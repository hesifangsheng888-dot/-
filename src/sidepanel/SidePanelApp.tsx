import { useEffect, useMemo, useState } from "react";
import { getProfileFieldOptions } from "../shared/profile";
import { loadCorrections, loadProfile, loadProfileLibrary, saveCorrection, setActiveProfile } from "../shared/storage";
import type { ProfileFieldOption, ResumeProfile, ResumeProfileLibrary, ScanMatch } from "../shared/types";

type MessageResponse = { ok: boolean; matches?: ScanMatch[]; site?: string; filled?: number; failed?: number };
const AUTO_FILL_THRESHOLD = 0.72;

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url || !/^https?:/.test(tab.url)) throw new Error("请在普通网页的网申页面中使用此插件。");
  return tab;
}

export function SidePanelApp() {
  const [profile, setProfile] = useState<ResumeProfile>();
  const [library, setLibrary] = useState<ResumeProfileLibrary>();
  const [profileId, setProfileId] = useState("");
  const [matches, setMatches] = useState<ScanMatch[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [site, setSite] = useState("");
  const [status, setStatus] = useState("请先扫描当前页面");
  const [busy, setBusy] = useState(false);
  const options = useMemo(() => profile ? getProfileFieldOptions(profile) : [], [profile]);
  const optionMap = useMemo(() => new Map(options.map((item) => [item.key, item])), [options]);

  useEffect(() => {
    const refresh = () => void loadProfileLibrary().then((data) => {
      setLibrary(data); setProfileId(data.activeProfileId);
      setProfile(data.profiles.find((entry) => entry.id === data.activeProfileId)!.profile);
    });
    refresh();
    const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === "local" && changes.resumeProfileLibrary) { refresh(); setMatches([]); setSelected(new Set()); setStatus("档案版本已更新，请重新扫描当前页面"); }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const chooseProfile = async (nextId: string) => {
    const nextLibrary = await setActiveProfile(nextId);
    const nextProfile = await loadProfile(nextId);
    setLibrary(nextLibrary); setProfileId(nextId); setProfile(nextProfile);
    setMatches([]); setSelected(new Set()); setSite("");
    setStatus(`已选择“${nextLibrary.profiles.find((entry) => entry.id === nextId)?.name}”，请扫描当前页面`);
  };

  const scan = async () => {
    setBusy(true); setStatus("正在扫描可填写字段…");
    try {
      const currentProfile = await loadProfile(profileId || undefined); setProfile(currentProfile);
      const tab = await activeTab(); const host = new URL(tab.url!).host;
      const corrections = (await loadCorrections())[host] ?? {};
      const profileValues = [
        ...getProfileFieldOptions(currentProfile).map(({ key, value }) => ({ key, value })),
        ...currentProfile.customQuestions.map((item, index) => ({ key: `customQuestions.${index}.question`, value: item.question }))
      ];
      const response = await chrome.tabs.sendMessage(tab.id!, { type: "SCAN_PAGE", profileValues, corrections }) as MessageResponse;
      const found = response.matches ?? []; setMatches(found); setSite(response.site ?? host);
      const ready = found.filter((item) => item.fieldKey && item.value && item.confidence >= AUTO_FILL_THRESHOLD);
      setSelected(new Set(ready.map((item) => item.elementId)));
      setStatus(found.length ? `已扫描 ${found.length} 个字段，其中 ${ready.length} 个可直接填充` : "当前页面未发现支持的常规表单字段");
    } catch (error) {
      setStatus(error instanceof Error && error.message.includes("Receiving end does not exist") ? "此页面尚未载入插件脚本，请刷新网页后重试。" : error instanceof Error ? error.message : "扫描失败");
    } finally { setBusy(false); }
  };

  const changeMapping = async (item: ScanMatch, fieldKey: string) => {
    const option = optionMap.get(fieldKey);
    setMatches((rows) => rows.map((row) => row.elementId === item.elementId ? { ...row, fieldKey: option?.key, value: option?.value, confidence: option ? 1 : 0, source: option ? "手动修正" : row.source } : row));
    setSelected((previous) => { const next = new Set(previous); option ? next.add(item.elementId) : next.delete(item.elementId); return next; });
    if (option && site) await saveCorrection(site, item.fingerprint, option.key);
  };

  const fill = async () => {
    const fields = matches.filter((item) => selected.has(item.elementId) && item.value).map(({ elementId, value }) => ({ elementId, value }));
    if (!fields.length) { setStatus("请至少勾选一个有值的字段"); return; }
    setBusy(true);
    try {
      const tab = await activeTab();
      const response = await chrome.tabs.sendMessage(tab.id!, { type: "FILL_FIELDS", fields }) as MessageResponse;
      setStatus(`已填写 ${response.filled ?? 0} 项${response.failed ? `，${response.failed} 项未成功` : ""}。请在网页中检查，插件不会提交表单。`);
    } catch (error) { setStatus(error instanceof Error ? error.message : "填充失败"); }
    finally { setBusy(false); }
  };

  const toggle = (id: string) => setSelected((previous) => { const next = new Set(previous); next.has(id) ? next.delete(id) : next.add(id); return next; });
  const changeManualValue = (item: ScanMatch, value: string) => {
    setMatches((rows) => rows.map((row) => row.elementId === item.elementId ? { ...row, value, confidence: value ? 1 : row.confidence, source: value ? "手动输入" : row.source } : row));
    setSelected((previous) => { const next = new Set(previous); value ? next.add(item.elementId) : next.delete(item.elementId); return next; });
  };

  const isDirectlyReady = (item: ScanMatch) => Boolean(item.value && ((item.fieldKey && item.confidence >= AUTO_FILL_THRESHOLD) || item.source === "手动输入"));
  const recognized = matches.filter(isDirectlyReady);
  const needsManual = matches.filter((item) => !isDirectlyReady(item));
  const readyFields = matches.filter((item) => selected.has(item.elementId) && item.value);

  return <main>
    <header><div className="brand"><img className="maodie-logo" src="/icons/maodie-success.png" alt="填写成功的耄耄" /><div><h1>耄耄简历助手</h1><p>自动识别 · 一键填充</p></div></div><button className="link" onClick={() => chrome.runtime.openOptionsPage()}>管理档案</button></header>
    {library && <label className="profile-picker"><span>本次使用的简历档案</span><select value={profileId} disabled={busy} onChange={(event) => void chooseProfile(event.target.value)}>{library.profiles.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select><small>切换后需要重新扫描，防止沿用上一版本的数据。</small></label>}
    <button className="scan" disabled={busy} onClick={() => void scan()}>{busy ? "处理中…" : "扫描当前页面"}</button>
    <div className="status" role="status">{status}</div>
    {matches.length === 0 && <section className="idle-state"><img src="/icons/maodie-empty.png" alt="等待添加简历内容的耄耋" /><div><strong>让耄耄看看这份表单</strong><span>扫描后会自动匹配档案字段</span></div></section>}
    {matches.length > 0 && <>
      <section className="quick-fill"><img className="quick-maodie" src="/icons/maodie-512.png" alt="认真核对字段的领带耄耄" /><div><strong>{recognized.length} 个字段已识别</strong><span>{needsManual.length > 0 ? `${needsManual.length} 个字段需要人工补充` : "没有待处理字段"}</span></div><button className="fill" disabled={busy || readyFields.length === 0} onClick={() => void fill()}>一键填充 {readyFields.length} 项</button></section>
      {recognized.length > 0 && <details className="recognized-list"><summary>查看或排除已识别字段（{recognized.length}）</summary><section className="list">
        {recognized.map((item) => <article className={`match ${selected.has(item.elementId) ? "selected" : ""}`} key={item.elementId}><div className="match-head"><label className="check"><input type="checkbox" checked={selected.has(item.elementId)} onChange={() => toggle(item.elementId)} /><span>{item.label}</span></label><span className="score high">{Math.round(item.confidence * 100)}%</span></div><div className="value">{item.value}</div><small>依据：{item.source}</small></article>)}
      </section></details>}
      {needsManual.length > 0 && <section className="manual-section"><div className="manual-title"><h2>人工补充</h2><p>只处理未识别、档案无值或可信度不足的字段。</p></div><div className="list">
        {needsManual.map((item) => <article className="match manual" key={item.elementId}><div className="match-head"><strong>{item.label}</strong><span className={`score ${item.confidence >= .55 ? "mid" : "low"}`}>{Math.round(item.confidence * 100)}%</span></div>
          <label className="mapping">使用档案字段<select value={item.fieldKey ?? ""} onChange={(e) => void changeMapping(item, e.target.value)}><option value="">请选择档案字段</option>{options.map((option) => <option value={option.key} key={option.key}>{option.label}</option>)}</select></label>
          <label className="manual-input">或仅为本次填写{item.tag === "textarea" ? <textarea rows={3} value={item.source === "手动输入" ? item.value ?? "" : ""} onChange={(event) => changeManualValue(item, event.target.value)} /> : <input value={item.source === "手动输入" ? item.value ?? "" : ""} onChange={(event) => changeManualValue(item, event.target.value)} />}</label>
          <small>{item.tag}/{item.inputType} · 当前依据：{item.source}</small>
        </article>)}
      </div></section>}
    </>}
  </main>;
}
