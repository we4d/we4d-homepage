/* 강사진 프로필이 섞이지 않는지 확인한다.  실행: node tools/check-instructors.js
   1) 사진 파일이 겹치거나 없어지지 않았는지
   2) 데이터 순서와 화면에 그려지는 순서가 같은지
      (현장 편집의 '순서 바꾸기'는 화면 순서대로 번호를 다시 매긴다.
       둘이 어긋나면 한 번 옮기는 순간 다른 사람 프로필이 딸려 들어간다) */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
eval(fs.readFileSync(path.join(root, 'js/content.js'), 'utf8').replace(/\bconst\b/g, 'var'));

const 문제 = [];

// 1) 사진
const 쓴곳 = {};
INSTRUCTORS.forEach(t => {
  if (!t.photo) return;
  (쓴곳[t.photo] = 쓴곳[t.photo] || []).push(t.kr);
  if (!fs.existsSync(path.join(root, t.photo))) 문제.push(`${t.kr}: 사진 파일이 없다 — ${t.photo}`);
});
Object.entries(쓴곳).forEach(([p, who]) => { if (who.length > 1) 문제.push(`사진 한 장을 ${who.join(' / ')} 이(가) 같이 쓰고 있다 — ${p}`); });

// 2) 순서
const 화면 = [];
INST_CATS.forEach(c => INSTRUCTORS.forEach((t, i) => { if (t.cat === c.k) 화면.push(i); }));
INSTRUCTORS.forEach((t, i) => { if (!화면.includes(i)) 문제.push(`${t.kr}: 분류 '${t.cat}' 가 없어서 화면에 안 나온다`); });
화면.forEach((v, i) => { if (v !== i) 문제.push(`순서가 어긋났다 — ${INSTRUCTORS[v].kr} 가 데이터 ${v}번인데 화면에서는 ${i}번째다`); });

if (문제.length) { console.error('❌ 문제 ' + 문제.length + '건\n' + 문제.map(m => ' - ' + m).join('\n')); process.exit(1); }
console.log(`✅ 이상 없음 — 선생님 ${INSTRUCTORS.length}명, 사진 ${Object.keys(쓴곳).length}장 모두 따로, 순서도 맞는다`);
