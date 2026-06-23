const { requirePermission } = require("../secure-auth");

module.exports = async (req, res) => {
  const session = await requirePermission(req, res, "view_materials");
  if (!session) {
    return;
  }

  const payload = {
    phasesHtml: `
      <div class="phase-list">
        <article class="phase-card">
          <div class="phase-card__head"><span class="phase-card__num">I</span><div><h3>Розгортання</h3><p>Закріпитися в Зоні, оцінити обстановку й зайти в роботу без зайвого шуму.</p></div></div>
          <ul class="phase-points">
            <li>розвідка секторів і маршрутів</li>
            <li>контакти серед сталкерів і дрібних посередників</li>
            <li>первинний збір даних по угрупованнях</li>
            <li>створення перших каналів інформації</li>
          </ul>
          <p class="phase-note">На цій фазі «Альфа» дивиться, слухає і не світиться без причини.</p>
        </article>
        <article class="phase-card">
          <div class="phase-card__head"><span class="phase-card__num">II</span><div><h3>Побудова впливу</h3><p>Тихо розкласти вплив через агентуру, торгівлю даними та точкові втручання.</p></div></div>
          <ul class="phase-points">
            <li>формування агентів і довірених контактів</li>
            <li>контроль окремих інформаційних потоків</li>
            <li>дезінформація і зрив чужих операцій через третіх осіб</li>
            <li>продаж маршрутів, розвідданих і доступів</li>
          </ul>
          <p class="phase-note">На цій фазі загін уже відчувається в Зоні, навіть якщо його не видно напряму.</p>
        </article>
        <article class="phase-card">
          <div class="phase-card__head"><span class="phase-card__num">III</span><div><h3>Бойові операції</h3><p>Працювати жорстко, але точково: ліквідації, диверсії, саботаж, виходи по формі.</p></div></div>
          <ul class="phase-points">
            <li>складні контракти високого ризику</li>
            <li>ліквідація цілей і прикриття відходу</li>
            <li>саботаж логістики або чужих ланцюгів впливу</li>
            <li>операції під прикриттям і через агентів</li>
          </ul>
          <p class="phase-note">Робота без хаосу. Кожен постріл, вихід і контакт мають давати результат.</p>
        </article>
        <article class="phase-card">
          <div class="phase-card__head"><span class="phase-card__num">IV</span><div><h3>Тіньовий контроль</h3><p>Керувати конфліктами в Зоні, не показуючи весь власний контур.</p></div></div>
          <ul class="phase-points">
            <li>подвійні контракти й багатошарова гра</li>
            <li>маніпуляція балансом сил між ГП</li>
            <li>ліквідація небезпечних вузлів впливу</li>
            <li>створення контрольованої нестабільності</li>
          </ul>
          <p class="phase-note">Фінальна мета — не просто воювати, а керувати темпом подій у Зоні.</p>
        </article>
      </div>
    `,
    charterHtml: `
      <div class="charter-layout">
        <article class="charter-card">
          <h3>Внутрішній устав</h3>
          <ol class="number-list">
            <li>Писати в КПК без анонімки заборонено.</li>
            <li>Знімати маску у формі найманця заборонено.</li>
            <li>Якщо обличчя було показано, наслідки треба прибрати в межах RP і правил сервера.</li>
            <li>Ієрархія обов'язкова: менший номер — вищий статус і пріоритет рішення.</li>
            <li>Контракти важливіші за особисті симпатії та OOC-емоції.</li>
            <li>База, зв'язок, маршрути та агентура не виносяться у публічний простір.</li>
          </ol>
        </article>
        <article class="charter-card">
          <h3>Робота по формі</h3>
          <div class="checklist">
            <div class="checklist__item">Перед виходом визначається лідер групи та провідник.</div>
            <div class="checklist__item">У голосі під час операцій — тільки робочі команди без флуда.</div>
            <div class="checklist__item">Перед рухом кожен перевіряє бинти, аптеки, енергетики та ремонтні набори.</div>
            <div class="checklist__item">Коротка зупинка — до 5 хвилин, довга — лише за реально безпечною причиною.</div>
            <div class="checklist__item">Уночі ліхтар використовує тільки провідник або окремо визначений боєць.</div>
          </div>
        </article>
      </div>
    `
  };

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = 200;
  res.end(JSON.stringify(payload));
};
