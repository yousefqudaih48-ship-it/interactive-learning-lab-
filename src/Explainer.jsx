import { useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, Sparkles } from 'lucide-react';

export default function Explainer() {
  const [playing, setPlaying] = useState(true);
  const [step, setStep] = useState(0);
  const stages = [
    { title: 'قبل التفاعل', text: 'لدينا جزيئان من الهيدروجين وجزيء واحد من الأكسجين.', label: 'المتفاعلات' },
    { title: 'إعادة ترتيب الذرات', text: 'تنفصل الروابط القديمة، ثم تتكوّن روابط جديدة بين الذرات.', label: 'إعادة الترتيب' },
    { title: 'بعد التفاعل', text: 'تتكوّن جزيئات الماء، مع بقاء عدد ذرات كل عنصر كما هو.', label: 'النواتج' },
  ];
  const next = () => setStep((s) => (s + 1) % stages.length);
  return <section className="explainer-section" aria-label="شرح مرئي لقانون حفظ الكتلة">
    <div className="explainer-heading">
      <div><div className="eyebrow"><i/> شاهد الفكرة وهي تحدث</div><h2>من المتفاعلات إلى النواتج</h2><p>شرح مرئي قصير لقانون حفظ الكتلة — دون فيديو خارجي أو اشتراك.</p></div>
      <span className="explainer-badge"><Sparkles size={14}/> رسوم متحركة تفاعلية</span>
    </div>
    <div className="explainer-card">
      <div className="explainer-stage">
        <div className="stage-top"><span>محاكاة التفاعل</span><span className="stage-counter">0{step + 1} / 03</span></div>
        <div className={'reaction-animation ' + (playing ? 'is-playing' : 'is-paused') + ' stage-' + step}>
          <div className="molecule hydrogen h-one"><i/><i/></div>
          <div className="molecule hydrogen h-two"><i/><i/></div>
          <div className="molecule oxygen"><i/><i/></div>
          <div className="reaction-arrow-animated">⟶</div>
          <div className="molecule water"><i/><i/><i/></div>
          <div className="atom-count"><span><b>4</b> ذرات H</span><span><b>2</b> ذرتا O</span></div>
        </div>
        <div className="explainer-controls">
          <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'إيقاف الحركة' : 'تشغيل الحركة'}>{playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? 'إيقاف' : 'تشغيل'}</button>
          <div className="stage-dots">{stages.map((s, i) => <button key={s.label} onClick={() => setStep(i)} className={step === i ? 'active' : ''} aria-label={s.title}/>)}</div>
          <button className="replay-control" onClick={() => { setStep(0); setPlaying(true) }}><RotateCcw size={15}/> إعادة</button>
        </div>
      </div>
      <div className="explainer-copy"><span className="explainer-step">المرحلة 0{step + 1}</span><h3>{stages[step].title}</h3><p>{stages[step].text}</p><div className="conservation-note"><Volume2 size={16}/><span>تذكّر: الذرات لا تفنى ولا تُستحدث أثناء التفاعل الكيميائي.</span></div><div className="explainer-nav"><button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>السابق</button><button onClick={next}>المرحلة التالية</button></div></div>
    </div>
  </section>;
}