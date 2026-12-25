import ReadAloud from './ReadAloud';
import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {subjects,topicText,questions,makeQuiz,quizPrompt,quizOption} from './data';
import './style.css';
const STORE='study-space-v1';
function load(){try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}}
const initial=load();
const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long'});
function daysLeft(d){const now=new Date();return Math.round((Date.parse(d+'T00:00:00')-new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime())/86400000)}
function App(){
 const [lang,setLang]=useState(initial.lang==='hi'?'hi':'en'),[theme,setTheme]=useState(initial.theme==='dark'?'dark':'light');
 const [progress,setProgress]=useState(initial.progress||{}),[view,setView]=useState({screen:'home'}),[quiz,setQuiz]=useState([]),[answers,setAnswers]=useState({}),[result,setResult]=useState(null),[code,setCode]=useState(''),[error,setError]=useState(''),[heart,setHeart]=useState(0),[showDates,setShowDates]=useState(false);
 const tr=(en,hi)=>lang==='en'?en:hi;
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.lang=lang==='hi'?'hi-Latn':'en';try{localStorage.setItem(STORE,JSON.stringify({lang,theme,progress}))}catch{}},[lang,theme,progress]);
 useEffect(()=>{window.scrollTo(0,0)},[view.screen,view.code,view.unit,view.topic]);
 useEffect(()=>{if(!heart)return;const id=setTimeout(()=>setHeart(0),2200);return()=>clearTimeout(id)},[heart]);
 const subject=subjects.find(s=>s.code===view.code),unit=subject?.units[view.unit],topic=unit?.topics[view.topic];
 const get=(s,u)=>progress[s.code+':'+u]||{read:[],passed:false,best:null};
 const unlocked=(s,u)=>u===0||get(s,u-1).passed;
 const totalTopics=subjects.reduce((acc,s)=>acc+s.units.reduce((n,u)=>n+u.topics.length,0),0);
 const totalRead=subjects.reduce((acc,s)=>acc+s.units.reduce((n,u,i)=>n+get(s,i).read.length,0),0);
 const totalDone=subjects.reduce((acc,s)=>acc+s.units.filter((_,i)=>get(s,i).passed).length,0);
 function nav(v){setView(v);setShowDates(false);setError('')}
 function update(s,u,patch){setProgress(prev=>{const key=s.code+':'+u;return {...prev,[key]:{read:[],passed:false,best:null,...prev[key],...patch}}})}
 function mark(){const p=get(subject,view.unit);if(!p.read.includes(view.topic))update(subject,view.unit,{read:[...p.read,view.topic]});}
 function openUnit(s,i){if(!unlocked(s,i))return;nav({screen:'unit',code:s.code,unit:i})}
 function startQuiz() {
    const historyKey = 'study-quiz-history-v2:' +
        subject.code + ':' + view.unit;

    let previousIds = [];

    try {
        previousIds = JSON.parse(
            localStorage.getItem(historyKey) || '[]'
        );
    } catch {}

    const seed = Math.floor(
        Math.random() * 2147483647
    );

    const nextQuiz = makeQuiz(
        unit, seed, previousIds
    );

    setQuiz(nextQuiz);

    try {
        localStorage.setItem(
            historyKey,
            JSON.stringify(nextQuiz.map(q => q.id))
        );
    } catch {}

    setAnswers({});
    setResult(null);
    setCode('');
    setError('');

    nav({...view, screen:'quiz'});
}
 function submit(){if(quiz.some(q=>answers[q.id]===undefined))return;const correct=quiz.filter(q=>answers[q.id]===q.correct).length;const pct=100*correct/quiz.length;const p=get(subject,view.unit);setResult({correct,pct});update(subject,view.unit,{best:Math.max(p.best??0,pct),passed:p.passed||pct>=90});}
 function advance(byCode=false){if(byCode&&code!=='042029'){setError(tr('Incorrect code. Try again.','Code galat hai. Dobara try karo.'));return}if(!byCode&&!get(subject,view.unit).passed)return;update(subject,view.unit,{passed:true});setHeart(Date.now());setCode('');setError('');if(view.unit+1<subject.units.length)nav({screen:'unit',code:subject.code,unit:view.unit+1});else nav({screen:'subject',code:subject.code});}
 const dateRows=<div className="dates">{subjects.map(s=><button key={s.code} className="date-row" onClick={()=>nav({screen:'subject',code:s.code})}><span className="date-block"><b>{new Date(s.date+'T12:00:00').getDate()}</b><small>JAN</small></span><span className="date-name"><b>{s.name}</b><small>{s.code} · {day(s.date)}</small></span><span className="date-time">2–5 PM</span></button>)}</div>;
 return <div className="shell">
 <header><button className="brand" onClick={()=>nav({screen:'home'})}><span className="brandmark">✳</span><span>study<span className="brand-accent">space.</span></span></button><div className="header-actions"><button className="icon-btn" title={tr('Datesheet','Exam datesheet')} onClick={()=>setShowDates(!showDates)}>▦ <span className="desktop">{tr('Datesheet','Datesheet')}</span></button><div className="seg" aria-label="Language"><button className={lang==='en'?'selected':''} onClick={()=>setLang('en')}>EN</button><button className={lang==='hi'?'selected':''} onClick={()=>setLang('hi')}>Hinglish</button></div><button className="icon-btn theme-btn" aria-label="Toggle dark and light theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?'☀':'☾'}</button></div></header>
 <main>
 {showDates?<section><div className="section-head"><div><h1>{tr('Exam schedule','Exam schedule')}</h1><p>{tr('Tentative • January 2027 · Reporting 1:30 PM','Tentative • January 2027 · Reporting 1:30 PM')}</p></div><button className="secondary" onClick={()=>setShowDates(false)}>{tr('Close','Band karo')}</button></div>{dateRows}</section>:<>
 {view.screen==='home'&&<>
 <div className="hero"><div><p className="eyebrow">MBA · SEMESTER 3</p><h1>{tr('Let’s study, Prachi.','Chalo padhein, Prachi.')}</h1><p>{tr('One topic at a time. You’ve got this.','Ek time par ek topic. Tum kar sakti ho!')}</p></div><span className="hero-spark" aria-hidden="true">✦</span></div>
 <div className="stats"><div><small>{tr('Topics read','Topics padhe')}</small><strong>{totalRead}<span> / {totalTopics}</span></strong><div className="meter"><i style={{width:100*totalRead/totalTopics+'%'}}/></div></div><div><small>{tr('Units unlocked via test or code','Test ya code se complete')}</small><strong>{totalDone}<span> / {subjects.reduce((n,s)=>n+s.units.length,0)}</span></strong><div className="meter"><i style={{width:100*totalDone/subjects.reduce((n,s)=>n+s.units.length,0)+'%'}}/></div></div><div><small>{tr('Exam subjects','Exam subjects')}</small><strong>{String(subjects.length).padStart(2,"0")}</strong><span className="muted">{tr('HR + Operations + Core','HR + Operations + Core')}</span></div></div>
 <div className="section-head"><div><h2>{tr('Your subjects','Tumhare subjects')}</h2><p>{tr('Choose a subject to begin.','Padhna start karne ke liye subject choose karo.')}</p></div></div>
 <div className="subject-grid">{subjects.map(s=>{const done=s.units.filter((_,i)=>get(s,i).passed).length;const left=daysLeft(s.date);return <button className={'subject-card '+s.group.toLowerCase()} key={s.code} onClick={()=>nav({screen:'subject',code:s.code})}><div className="card-top"><span className="subject-icon">{s.group}</span><span className="code-label">{s.code}</span></div><h3>{s.name}</h3><p>{fmt(s.date)} · {left>0?tr(left+' days left',left+' din baaki'):left===0?tr('Today','Aaj'):tr('Exam date passed','Exam date beet gayi')}</p><div className="meter"><i style={{width:done*20+'%'}}/></div><div className="card-foot"><span>{done}/5 {tr('units complete','units complete')}</span><span>→</span></div></button>})}</div>
 <div className="section-head"><div><h2>{tr('Exam dates','Exam dates')}</h2><p>{tr('Tentative schedule · Reporting 1:30 PM','Tentative schedule · Reporting 1:30 PM')}</p></div></div>{dateRows}
 </>}
 {subject&&view.screen!=='home'&&<div className="crumb"><button onClick={()=>nav({screen:'home'})}>{tr('Subjects','Subjects')}</button><span>›</span><button onClick={()=>nav({screen:'subject',code:subject.code})}>{subject.code}</button>{unit&&<><span>›</span><button onClick={()=>openUnit(subject,view.unit)}>{tr('Unit','Unit')} {view.unit+1}</button></>}{topic&&<><span>›</span><span>{tr('Topic','Topic')} {view.topic+1}</span></>}</div>}
 {view.screen==='subject'&&subject&&<><div className="section-head"><div><span className="code-label">{subject.code} · {subject.group}</span><h1>{subject.name}</h1><p>{fmt(subject.date)} · 2:00–5:00 PM</p></div></div>{subject.code==='BMBHR02'||subject.code==='BMBHR03'?<div className="notice">{tr('Labour law notes explain historical syllabus concepts, not current compliance advice. Verify current legislation and applicability separately.','Labour law notes historical syllabus concepts hain, current compliance advice nahi. Current law aur applicability alag verify karo.')}</div>:null}<div className="unit-list">{subject.units.map((u,i)=>{const p=get(subject,i),open=unlocked(subject,i);return <button key={i} className="unit-card" disabled={!open} onClick={()=>openUnit(subject,i)}><span className="unit-num">{String(i+1).padStart(2,'0')}</span><span className="unit-text"><b>{u.title}</b><small>{u.topics.length} {tr('topics','topics')} · {p.read.length}/{u.topics.length} {tr('read','padhe')}{p.best!==null?' · '+tr('Best','Best')+' '+p.best.toFixed(0)+'%':''}</small></span><span className={'status '+(p.passed?'done':'')}>{p.passed?'✓':open?'→':'🔒'}</span></button>})}</div></>}
 {view.screen==='unit'&&unit&&<><div className="section-head"><div><span className="code-label">UNIT {view.unit+1} / 5</span><h1>{unit.title}</h1><p>{get(subject,view.unit).read.length}/{unit.topics.length} {tr('topics read','topics padhe')}</p></div></div><div className="unit-list">{unit.topics.map((t,i)=><button className="unit-card" key={i} onClick={()=>nav({...view,screen:'topic',topic:i})}><span className="unit-num">{String(i+1).padStart(2,'0')}</span><span className="unit-text"><b>{t.title}</b><small>{tr('Notes · Example · 5 answers','Notes · Example · 5 answers')}</small></span><span className="status">{get(subject,view.unit).read.includes(i)?'✓':'→'}</span></button>)}</div><div className="test-cta"><div><h3>{tr('Unit test','Unit test')}</h3><p>{unit.topics.length*2} {tr('questions · 90% to progress','questions · aage jaane ke liye 90%')}</p></div><button className="primary" onClick={startQuiz}>{tr('Start test','Test shuru karo')} →</button></div></>}
 {view.screen==='topic'&&topic&&<><div className="section-head"><div><span className="code-label">{tr('TOPIC','TOPIC')} {view.topic+1} / {unit.topics.length}</span><h1>{topic.title}</h1></div></div><div className="reader">
<ReadAloud
    key={subject.code + '-' + view.unit + '-' + view.topic}
    lang={lang}
    items={[
        {
            label: tr('Complete lesson and Q&A','Poora topic aur Q&A'),
            text: [
                topic.title,
                topicText(topic,lang).explanation,
                topicText(topic,lang).example,
                topicText(topic,lang).application,
                ...questions(topic,lang).map(q => q[1]+'. '+q[2])
            ].join('. ')
        },
        {
            label: tr('Concept and examples','Concept aur examples'),
            text: [
                topicText(topic,lang).explanation,
                topicText(topic,lang).example,
                topicText(topic,lang).application
            ].join('. ')
        },
        ...questions(topic,lang).map(q => ({
            label: q[0] + ' question',
            text: q[1] + '. ' + q[2]
        }))
    ]}
/>
<article className="panel"><h2>{tr('Understand the concept','Concept samjho')}</h2><p>{topicText(topic,lang).explanation}</p><div className="example"><h3>{tr('Real-world example','Real-world example')}</h3><p>{topicText(topic,lang).example}</p></div><h3>{tr('Practical use case','Practical use case')}</h3><p>{topicText(topic,lang).application}</p></article><article className="panel"><h2>{tr('Exam questions & answers','Exam questions & answers')}</h2><p className="muted">{tr('Five answer lengths, from quick revision to structured exam practice.','Quick revision se structured exam practice tak five answer lengths.')}</p>{questions(topic,lang).map(([type,q,a],i)=><div className="qa" key={type}><span className="level">{type}</span><h3>{i+1}. {q}</h3><p className="answer">{a}</p></div>)}</article><div className="reading-nav"><button className="secondary" onClick={()=>view.topic>0?nav({...view,topic:view.topic-1}):openUnit(subject,view.unit)}>{tr('← Back','← Peeche')}</button><button className="primary" onClick={()=>{mark();if(view.topic+1<unit.topics.length)nav({...view,topic:view.topic+1});else openUnit(subject,view.unit)}}>{view.topic+1<unit.topics.length?tr('Mark read & next →','Read mark karo & next →'):tr('Finish topic ✓','Topic complete ✓')}</button></div></div></>}
 {view.screen==='quiz'&&unit&&(()=>{const count=quiz.filter(q=>answers[q.id]!==undefined).length;return <><div className="section-head"><div><span className="code-label">UNIT {view.unit+1} · {tr('TEST','TEST')}</span><h1>{unit.title}</h1><p>{count}/{quiz.length} {tr('answered','answers diye')} · {tr('Pass at 90%','Pass ke liye 90%')}</p></div></div><div className="meter quiz-meter"><i style={{width:100*count/quiz.length+'%'}}/></div>{result&&<div className={'result '+(result.pct>=90?'pass':'fail')}><h2>{result.pct>=90?tr('You did it!','Tumne kar dikhaya!'):tr('Keep going!','Koshish jaari rakho!')}</h2><div className="score">{result.pct.toFixed(0)}%</div><p>{result.correct}/{quiz.length} {tr('correct answers','sahi answers')}</p><p>{result.pct>=90?tr('The next unit is unlocked.','Next unit unlock ho gayi.'):tr('Review the answers and try again.','Answers review karo aur dobara try karo.')}</p><div className="result-actions"><button className="secondary" onClick={startQuiz}>{tr('Retry test','Dobara test do')}</button>{get(subject,view.unit).passed&&<button className="primary" onClick={()=>advance()}>{view.unit<4?tr('Next unit →','Next unit →'):tr('Finish subject ✓','Subject complete ✓')}</button>}</div>{result.pct<90&&!get(subject,view.unit).passed&&<form className="override" onSubmit={e=>{e.preventDefault();advance(true)}}><label htmlFor="code">{tr('Access code (optional)','Access code (optional)')}</label><div><input id="code" type="password" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} placeholder="••••••"/><button className="secondary" type="submit">{tr('Continue','Aage jao')}</button></div>{error&&<small role="alert">{error}</small>}</form>}</div>}
 <ReadAloud
    key={subject.code + '-' + view.unit + '-' + quiz.map(q=>q.id).join('-')}
    lang={lang}
    items={quiz.map((q,i)=>({
        label: 'Question ' + (i+1),
        text: quizPrompt(q,unit,lang) + '. ' +
            q.options.map((o,j)=>
                'Option ' + (j+1) + '. ' +
                quizOption(q,unit.topics[o],lang)
            ).join('. ')
    }))}
/>
<div className="quiz-items">{quiz.map((q,i)=>{const t=unit.topics[q.topic];return <fieldset className="panel quiz-card" key={q.id} disabled={!!result}><legend>{i+1} / {quiz.length}</legend><h3>{quizPrompt(q,unit,lang)}</h3>{q.options.map(o=>{const item=quizOption(q,unit.topics[o],lang);const chosen=answers[q.id]===o;return <label key={o} className={'option '+(chosen?'chosen ':'')+(result&&o===q.correct?'correct ':result&&chosen?'wrong ':'')}><input type="radio" name={q.id} checked={chosen} onChange={()=>setAnswers(prev=>({...prev,[q.id]:o}))}/><span>{item}</span>{result&&o===q.correct&&<span>✓</span>}</label>})}</fieldset>})}</div>{!result&&<div className="reading-nav"><button className="secondary" onClick={()=>openUnit(subject,view.unit)}>{tr('Back to unit','Unit par jao')}</button><button className="primary" disabled={count!==quiz.length} onClick={()=>{submit();window.scrollTo(0,0)}}>{tr('Submit test','Test submit karo')}</button></div>}{result&&<button className="secondary" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>{tr('Back to result ↑','Result par jao ↑')}</button>}</>})()}
 </>}
 </main><footer>{tr('Your progress is saved on this device.','Progress isi device par save hoti hai.')}</footer>
 {heart!==0&&<div key={heart} className="surprise" role="status" aria-label="Well done">😘</div>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);



