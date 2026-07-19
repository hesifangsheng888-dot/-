import { chromium } from "playwright-core";
import path from "node:path";

const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const contentScript = path.resolve("dist/content-script.js");
const browser = await chromium.launch({ headless: true, executablePath: edgePath });
const page = await browser.newPage();

await page.setContent(`<!doctype html><html><head><style>
  .form-item { display:block; margin:12px; }
  .form-item__control, .phoenix-select, input, textarea { display:block; width:320px; min-height:28px; }
  .phoenix-selectList__listItem { display:none; }
  .phoenix-select.open + .phoenix-selectList .phoenix-selectList__listItem { display:block; }
</style></head><body>
  <div id="person_Recruitment_extPerfectPersonProfile_demo">
  <div class="form-item"><div class="form-item__title"><span class="form-item__text">姓名</span></div><div class="form-item__control"><input class="phoenix-input__input" /></div></div>
  <div class="form-item"><div class="form-item__title"><span class="form-item__text">邮箱</span></div><div class="form-item__control"><input type="email" class="phoenix-input__input" /></div></div>
  <div class="form-item"><div class="form-item__title"><span class="form-item__text">性别</span></div><div class="form-item__control"><div class="phoenix-radio-group"><div class="phoenix-radio-group__radioItem"><div class="phoenix-radio"><span class="phoenix-radio__radio-text">男</span></div></div><div class="phoenix-radio-group__radioItem"><div class="phoenix-radio"><span class="phoenix-radio__radio-text">女</span></div></div></div></div></div>
  <div class="form-item"><div class="form-item__title"><span class="form-item__text">最高学历</span></div><div class="form-item__control"><div class="phoenix-select" tabindex="0"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">本科</div><div class="phoenix-selectList__listItem">硕士</div></div></div></div>
  <div class="form-item"><div class="form-item__title"><span class="form-item__text">是否接受调剂</span></div><div class="form-item__control"><label><input type="radio" name="relocate" value="是" />是</label><label><input type="radio" name="relocate" value="否" />否</label></div></div>
  <div class="form-item"><div class="form-item__title"><span class="form-item__text">出生日期</span></div><div class="form-item__control"><div class="phoenix-date-picker"><input type="date" /></div></div></div>
  </div>
  <div id="language_Recruitment_extPerfectLang_demo">
    <div class="form-item"><div class="form-item__title"><span class="form-item__text">语言类型</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">英语</div></div></div></div>
    <div class="form-item"><div class="form-item__title"><span class="form-item__text">掌握程度</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">熟练</div></div></div></div>
    <div class="form-item"><div class="form-item__title"><span class="form-item__text">听说</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">熟练</div></div></div></div>
    <div class="form-item"><div class="form-item__title"><span class="form-item__text">读写</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">精通</div></div></div></div>
  </div>
  <div id="internship_Recruitment_extPerfectApplicantInternship_demo">
    <div class="internship-row">
      <div class="form-item"><div class="form-item__title"><span class="form-item__text">单位名称</span></div><div class="form-item__control"><input /></div></div>
      <div class="form-item"><div class="form-item__title"><span class="form-item__text">开始时间</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">2020-01</div><div class="phoenix-selectList__listItem">2021-01</div><div class="phoenix-selectList__listItem">2022-01</div></div></div></div>
      <div class="form-item"><div class="form-item__title"><span class="form-item__text">结束时间</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">2020-06</div><div class="phoenix-selectList__listItem">2021-06</div><div class="phoenix-selectList__listItem">2022-06</div></div></div></div>
      <div class="form-item"><div class="form-item__title"><span class="form-item__text">实习内容</span></div><div class="form-item__control"><textarea></textarea></div></div>
      <div class="form-item"><div class="form-item__title"><span class="form-item__text">证明人</span></div><div class="form-item__control"><input /></div></div>
    </div>
    <div id="internship_Recruitment_extPerfectApplicantInternship_demo_addButton"><span>添加实习经历</span></div>
  </div>
  <div id="campus_Recruitment_extPerfectSchoolPractice_demo">
    <div class="form-item"><div class="form-item__title"><span class="form-item__text">开始时间</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">2019-09</div></div></div></div>
    <div class="form-item"><div class="form-item__title"><span class="form-item__text">结束时间</span></div><div class="form-item__control"><div class="phoenix-select"><input class="phoenix-select__input" readonly /></div><div class="phoenix-selectList"><div class="phoenix-selectList__listItem">2020-06</div></div></div></div>
  </div>
  <label><input id="privacy" type="checkbox" />同意隐私政策</label>
  <script>
    document.body.addEventListener('click', event => {
      const select = event.target.closest('.phoenix-select');
      if (select) { document.querySelectorAll('.phoenix-select.open').forEach(item => item.classList.remove('open')); select.classList.add('open'); return; }
      const option = event.target.closest('.phoenix-selectList__listItem');
      if (option) { const owner = option.closest('.phoenix-selectList').previousElementSibling; owner.querySelector('input').value = option.textContent.trim(); owner.dataset.selected = option.textContent.trim(); owner.classList.remove('open'); return; }
      const radio = event.target.closest('.phoenix-radio'); if (radio) radio.closest('.phoenix-radio-group').dataset.selected = radio.textContent.trim();
    });
    document.querySelector('[id$="_addButton"]').addEventListener('click', event => {
      const module = event.currentTarget.parentElement; const row = module.querySelector('.internship-row').cloneNode(true);
      row.querySelectorAll('input,textarea').forEach(control => control.value = ''); module.insertBefore(row, event.currentTarget);
    });
  <\/script>
</body></html>`);

await page.evaluate(() => {
  window.__messageListeners = [];
  window.chrome = {
    runtime: {
      onMessage: {
        addListener(listener) { window.__messageListeners.push(listener); }
      }
    }
  };
});

await page.addScriptTag({ path: contentScript });

const result = await page.evaluate(async () => {
  const listener = window.__messageListeners[0];
  const send = (message) => new Promise((resolve) => listener(message, {}, resolve));
  const profileValues = [
    { key: "basic.name", value: "张三" },
    { key: "basic.email", value: "zhangsan@example.com" },
    { key: "basic.gender", value: "男" },
    { key: "education.0.degree", value: "本科" },
    { key: "objective.willingToRelocate", value: "是" },
    { key: "basic.birthDate", value: "2001-08-09" },
    { key: "languages.0.language", value: "英语" }, { key: "languages.0.level", value: "熟练" },
    { key: "languages.0.listeningSpeaking", value: "熟练" }, { key: "languages.0.readingWriting", value: "精通" },
    { key: "campusExperiences.0.startMonth", value: "2019-09" }, { key: "campusExperiences.0.endMonth", value: "2020-06" },
    ...[0, 1, 2].flatMap(index => [
      { key: `internships.${index}.company`, value: `实习单位${index + 1}` },
      { key: `internships.${index}.startMonth`, value: `202${index}-01` },
      { key: `internships.${index}.endMonth`, value: `202${index}-06` },
      { key: `internships.${index}.description`, value: `实习内容${index + 1}` },
      { key: `internships.${index}.referee`, value: `证明人${index + 1}` }
    ])
  ];
  const scan = await send({ type: "SCAN_PAGE", profileValues, corrections: {} });
  const directlyFillable = scan.matches.filter((match) => match.fieldKey && match.value && match.confidence >= 0.72);
  const fill = await send({ type: "FILL_FIELDS", fields: directlyFillable.map(({ elementId, value }) => ({ elementId, value })) });
  return {
    scan: scan.matches.map(({ label, fieldKey, confidence, inputType, value }) => ({ label, fieldKey, confidence, inputType, value })),
    directlyFillable: directlyFillable.length,
    fill,
    values: {
      name: document.querySelectorAll('.phoenix-input__input')[0].value,
      email: document.querySelector('input[type=email]').value,
      gender: document.querySelector('.phoenix-radio-group').dataset.selected,
      degree: document.querySelector('.phoenix-select').dataset.selected,
      relocate: document.querySelector('input[name=relocate]:checked')?.value,
      birthDate: document.querySelector('input[type=date]').value,
      language: Array.from(document.querySelectorAll('#language_Recruitment_extPerfectLang_demo .phoenix-select')).map(select => select.dataset.selected),
      campus: Array.from(document.querySelectorAll('#campus_Recruitment_extPerfectSchoolPractice_demo .phoenix-select')).map(select => select.dataset.selected),
      internships: Array.from(document.querySelectorAll('.internship-row')).map(row => [
        row.querySelector('.form-item:nth-child(1) input').value,
        row.querySelector('.form-item:nth-child(2) .phoenix-select').dataset.selected,
        row.querySelector('.form-item:nth-child(3) .phoenix-select').dataset.selected,
        row.querySelector('.form-item:nth-child(4) textarea').value,
        row.querySelector('.form-item:nth-child(5) input').value
      ]),
      privacy: document.querySelector('#privacy').checked
    }
  };
});

console.log(JSON.stringify(result, null, 2));
await browser.close();

if (result.directlyFillable !== 27 || result.fill.filled !== 27 || result.values.language.some((value) => !value) || result.values.campus.some((value) => !value) || result.values.internships.length !== 3 || result.values.internships.flat().some((value) => !value) || result.values.privacy) process.exit(1);
