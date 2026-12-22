export default function LetterPage() {
  return (
    <main className="giveaway-page min-h-screen px-4 py-8 sm:px-8">
      <header className="site-nav relative z-10 mx-auto max-w-5xl" aria-label="Main navigation">
        <a className="site-nav__brand" href="/">
          PolarCaptain ✦
        </a>
        <a className="site-nav__link" href="/">
          ← กลับหน้าแรก
        </a>
      </header>

      <section className="giveaway-content" aria-labelledby="letter-title">
        <div className="function-card__icon" aria-hidden="true">💌</div>
        <p className="doodle-label text-sm font-bold uppercase tracking-[0.3em]">
          PolarCaptain Mail
        </p>
        <h1 className="giveaway-title mt-4" id="letter-title">เขียนจดหมายถึงซานต้า</h1>
        <p className="giveaway-intro">
          ฟีเจอร์เขียนการ์ดกำลังเตรียมตัวมาเจอทุกคนเร็ว ๆ นี้
        </p>
        <p className="function-card__coming-soon letter-coming-soon">Coming soon</p>
        <a className="doodle-button doodle-button--dark mt-8 inline-flex px-7 py-3 font-bold" href="/">
          กลับหน้าแรก
        </a>
      </section>
    </main>
  );
}
