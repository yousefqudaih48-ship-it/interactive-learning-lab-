import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, GraduationCap } from 'lucide-react';

const questions = [
  { q: 'ما القانون الذي يفسّر ثبات كتلة المواد في التفاعل الكيميائي؟', options: ['قانون حفظ الكتلة', 'قانون الجاذبية', 'قانون الانعكاس'], answer: 0, why: 'قانون حفظ الكتلة: مجموع كتل المتفاعلات يساوي مجموع كتل النواتج في نظام مغلق.' },
  { q: 'ماذا نغيّر عند موازنة المعادلة الكيميائية؟', options: ['رموز العناصر', 'المعاملات أمام الصيغ', 'الأرقام الصغيرة داخل الصيغ'], answer: 1, why: 'نغيّر المعاملات فقط حتى يتساوى عدد ذرات كل عنصر في الطرفين.' },
  { q: 'ما المعامل الصحيح للأكسجين في المعادلة: 2H₂ + O₂ → 2H₂O؟', options: ['1', '2', '3'], answer: 0, why: 'جزيء أكسجين واحد يحتوي ذرتين، وهما تكفيان لتكوين جزيئَي ماء.' },
  { q: 'كم ذرة هيدروجين توجد في 3H₂؟', options: ['3', '5', '6'], answer: 2, why: 'كل جزيء H₂ يحتوي ذرتين، والمعامل 3 يعني ثلاثة جزيئات: 3 × 2 = 6.' },
  { q: 'في المعادلة N₂ + 3H₂ → 2NH₃، كم ذرة نيتروجين في كل طرف؟', options: ['1', '2', '3'], answer: 1, why: 'N₂ يحتوي ذرتين، و2NH₃ يحتوي أيضًا ذرتين من النيتروجين.' },
  { q: 'لماذا لا يجوز تغيير الرقم الصغير في الصيغة أثناء الموازنة؟', options: ['لأنه يغيّر نوع المادة', 'لأنه لا يظهر في المعادلة', 'لأنه يغيّر لون المادة'], answer: 0, why: 'تغيير الرقم الصغير يغيّر تركيب المادة وهويتها الكيميائية، وليس عدد الجزيئات فقط.' },
];

export default function Quiz() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const score = useMemo(() => questions.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0), [answers]);
  return <section className="quiz-section" id="quiz">
    <div className="quiz-section-head"><div><div className="eyebrow"><i/> اختبر فهمك</div><h2>تحدّي المعرفة</h2><p>ستة أسئلة قصيرة لتتأكد من فهمك للمفاهيم الأساسية.</p></div><span className="quiz-total"><GraduationCap size={16}/> 6 أسئلة</span></div>
    <div className="quiz-question-list">{questions.map((q, i) => <article className="quiz-question" key={i}>
      <div className="quiz-question-title"><span>السؤال 0{i + 1}</span><b>{q.q}</b></div>
      <div className="quiz-answer-grid">{q.options.map((option, j) => {
        const chosen = answers[i] === j;
        const correct = q.answer === j;
        const stateClass = submitted ? (correct ? 'right' : chosen ? 'incorrect' : '') : chosen ? 'chosen' : '';
        return <button key={option} className={'quiz-answer ' + stateClass} onClick={() => { if (!submitted) setAnswers((a) => ({...a, [i]: j})); }} disabled={submitted}>{option}{submitted && correct && <CheckCircle2 size={15}/>}</button>;
      })}</div>
      {submitted && <p className="quiz-explanation">{q.why}</p>}
    </article>)}</div>
    <div className="quiz-footer">{submitted ? <><strong>نتيجتك: {score} من 6</strong><span>{score === 6 ? 'ممتاز! أتقنت المفاهيم.' : score >= 4 ? 'عمل جيد! راجع التفسيرات لتثبيت فهمك.' : 'لا بأس، أعد مراجعة الدرس ثم حاول مجددًا.'}</span><button onClick={() => { setAnswers({}); setSubmitted(false); }}><RotateCcw size={15}/> إعادة الاختبار</button></> : <><span>{Object.keys(answers).length} من 6 إجابات محددة</span><button disabled={Object.keys(answers).length !== 6} onClick={() => setSubmitted(true)}>اعرض النتيجة</button></>}</div>
  </section>;
}