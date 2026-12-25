import source from './content.txt?raw';
export function parseContent(raw) {
  const subjects=[]; let s,u;
  for (const line of raw.trim().split(/\r?\n/).filter(Boolean)) {
    if(line.startsWith('# ')){const [code,name,date,group]=line.slice(2).split('|');s={code,name,date,group,units:[]};subjects.push(s);}
    else if(line.startsWith('## ')){u={title:line.slice(3),topics:[]};s.units.push(u);}
    else {const [title,en,hi,exampleEn,exampleHi,useEn,useHi]=line.split('|');if(!useHi) throw Error('Incomplete topic: '+title);u.topics.push({title,en,hi,exampleEn,exampleHi,useEn,useHi});}
  }
  return subjects.sort((a,b)=>a.date.localeCompare(b.date));
}
export const subjects=parseContent(source);
export const topicText=(t,lang)=>({explanation:t[lang],example:t[lang==='en'?'exampleEn':'exampleHi'],application:t[lang==='en'?'useEn':'useHi']});
export function questions(t,lang){
 const {explanation:e,example:x,application:a}=topicText(t,lang);
 const [first,...other]=e.split(/(?<=\.)\s+/);const detail=other.join(' ');
 return lang==='en'?[
  ['Very short', 'Define '+t.title+'.',first],
  ['Short','Explain the main idea of '+t.title+'.',e],
  ['Medium','Explain '+t.title+' with a suitable example.',e+'\n\nExample: '+x],
  ['Long','How can an organization apply '+t.title+' in practice?',e+'\n\nPractical approach: '+a+'\n\nExample: '+x+'\n\nReview the result against the original objective and correct any gaps.'],
  ['Very long','Discuss '+t.title+', its practical use and how its effectiveness can be evaluated.', 'Introduction: '+first+'\n\nConcept: '+(detail||e)+'\n\nPractical illustration: '+x+'\n\nApplication: '+a+'\n\nEvaluation: Set a baseline, observe changes after implementation, ask the people affected for feedback and compare the results with the desired objective.\n\nConclusion: '+t.title+' is useful when the concept is connected to real decisions and results.']
 ]:[
  ['Very short',t.title+' ka meaning kya hai?',first],
  ['Short',t.title+' ka main concept explain karo.',e],
  ['Medium',t.title+' ko ek suitable example ke saath samjhao.',e+'\n\nExample: '+x],
  ['Long',t.title+' ko organization mein practically kaise use karenge?',e+'\n\nPractical approach: '+a+'\n\nExample: '+x+'\n\nResult ko original objective se compare karo aur gaps correct karo.'],
  ['Very long',t.title+', uska practical use aur effectiveness evaluate karne ka tareeka discuss karo.','Introduction: '+first+'\n\nConcept: '+(detail||e)+'\n\nPractical example: '+x+'\n\nApplication: '+a+'\n\nEvaluation: Baseline set karo, implementation ke baad change dekho, affected logon se feedback lo aur results ko desired objective se compare karo.\n\nConclusion: '+t.title+' tab useful hai jab concept real decisions aur results se connect ho.']
 ];
}
function shuffle(arr,seed){const a=[...arr];let n=seed>>>0;for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
export function makeQuiz(unit, seed, previousIds = []) {
    const kinds = [
        'concept',
        'example',
        'application',
        'identifyConcept',
        'identifyExample'
    ];

    const topics = unit.topics;

    const previous = new Set(
        Array.isArray(previousIds) ? previousIds : []
    );

    let selected = [];

    topics.forEach((topic, i) => {
        const bank = kinds.map((kind, k) => ({
            id: i + '-' + kind,
            topic: i,
            kind,
            correct: i,
            options: shuffle(
                [
                    i,
                    ...shuffle(
                        topics.map((_, j) => j)
                            .filter(j => j !== i),
                        seed + i * 37 + k
                    ).slice(0, 3)
                ],
                seed + i * 71 + k * 109
            )
        }));

        const oldQuestions = bank.filter(
            q => previous.has(q.id)
        );

        const newQuestions = bank.filter(
            q => !previous.has(q.id)
        );

        if (oldQuestions.length && newQuestions.length) {
            selected.push(
                shuffle(oldQuestions, seed + i)[0]
            );

            selected.push(
                shuffle(newQuestions, seed + i * 13)[0]
            );
        } else {
            selected.push(
                ...shuffle(bank, seed + i * 21).slice(0, 2)
            );
        }
    });

    return shuffle(selected, seed + 17);
}

export function quizPrompt(q, unit, lang) {
    const t = unit.topics[q.topic];
    const content = topicText(t, lang);
    const hi = lang === 'hi';

    switch (q.kind) {
        case 'concept':
            return hi
                ? t.title + ' ka correct meaning kya hai?'
                : 'Which explanation best describes ' + t.title + '?';

        case 'example':
            return hi
                ? t.title + ' ka correct practical example kaunsa hai?'
                : 'Which example best illustrates ' + t.title + '?';

        case 'application':
            return hi
                ? t.title + ' ko practically kaise apply karenge?'
                : 'How should an organization apply ' + t.title + '?';

        case 'identifyConcept':
            return (hi
                ? 'Yeh explanation kis concept se related hai? '
                : 'Which concept matches this explanation? ')
                + content.explanation;

        case 'identifyExample':
            return (hi
                ? 'Yeh situation kis concept ka example hai? '
                : 'Which concept is illustrated by this situation? ')
                + content.example;
    }
}

export function quizOption(q, topic, lang) {
    const content = topicText(topic, lang);

    switch (q.kind) {
        case 'concept':
            return content.explanation;

        case 'example':
            return content.example;

        case 'application':
            return content.application;

        case 'identifyConcept':
        case 'identifyExample':
            return topic.title;
    }
}
