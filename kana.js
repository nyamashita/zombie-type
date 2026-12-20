const dictionary = [
  'つき しろ ほし かぎ まち きり はな そら うみ かぜ もり よる ゆき ほね くも おに やみ ふね ちず りん',
  'まほう つるぎ きつね ひかり とびら みずうみ ひつじ しずく つばさ かがみ いのち あくま きょう けんし らっぱ みっつ りゅう こおり ちから しゃこ ほのお ふぶき',
  'ゆうしゃ まほうじん たいまつ しんでん かいぶつ ぼうけん けっかい にんじゃ しょうり たからばこ てっぺき まもの せいれい はんにん ぎんいろ ちゃいろ はくば じゅもん どうくつ みかづき あんこく かっせん おうさま しんえん',
  'まほうつかい ほしぞら よろいかぶと くらやみ おまもり しゅりけん こっとうや まほうせき かいふくやく りゅうせい ひみつきち しょうぐん くろまじゅつ しろまじゅつ はがねのつるぎ けんじゃのいし でんせつのけん こおりのしろ ししゃのもり きんのかぎ ふしちょう あかいくつ まよいみち おばけやしき つきあかり しんりんよく ぼうけんしゃ ちかめいろ せんしのたて ほのおのやり かぜのまほう ひかりのたて ねむりひめ まじゅつし りゅうのきば ほしのかけら ふういん てんしのはね きょだいへび ほうせきばこ まよなかのつき',
  'まほうのつえ ひかりのつるぎ こおりのつるぎ いにしえのしろ ふしぎなくすり りゅうのうろこ まほうのほうき ようせいのもり のろわれたしろ さいごのとびら ぎんのゆびわ かくされたみち かえらずのもり おうごんのかぎ もりのばんにん かげのきしだん まよいのほこら みかづきのよる まほうのじゅう てんくうのしろ'
].join(' ').split(' ');
const choices = {};
for (const row of [
  'あいうえお a i u e o','かきくけこ ka ki ku ke ko','さしすせそ sa shi su se so',
  'たちつてと ta chi tsu te to','なにぬねの na ni nu ne no','はひふへほ ha hi fu he ho',
  'まみむめも ma mi mu me mo','やゆよ ya yu yo','らりるれろ ra ri ru re ro',
  'わを wa wo','がぎぐげご ga gi gu ge go','ざじずぜぞ za ji zu ze zo',
  'だぢづでど da di du de do','ばびぶべぼ ba bi bu be bo','ぱぴぷぺぽ pa pi pu pe po',
  'ぁぃぅぇぉ xa xi xu xe xo','ゃゅょ xya xyu xyo','っ xtu','ー -'
]) {
  const [kana,...keys] = row.split(' ');
  [...kana].forEach((k,i) => choices[k] = [keys[i]]);
}
for (const k of 'ぁぃぅぇぉゃゅょっ') choices[k].push('l'+choices[k][0].slice(1));
for (const row of ['し si ci','ち ti','つ tu','ふ hu','じ zi','い yi','う wu whu','か ca','く cu qu','こ co','せ ce','っ xtsu ltsu']) {
  const [k,...extra] = row.split(' ');
  choices[k].push(...extra);
}
for (const row of ['き ky','ぎ gy','し sh sy','じ j zy jy','ち ch ty cy','ぢ dy','に ny','ひ hy','び by','ぴ py','み my','り ry']) {
  const [k,...prefixes] = row.split(' ');
  [...'ゃゅょ'].forEach((small,i) => choices[k+small] = prefixes.map(p => p+'auo'[i]));
}

// Keep all viable paths, including a separate small kana after a full syllable.
function romanize(word) {
  const edges = [];
  const guide = [];
  guide[word.length] = '';
  for (let i=word.length-1;i>=0;i--) {
    const char = word[i];
    const pair = choices[word.slice(i,i+2)];
    const options = [];
    if (pair && i+1<word.length) {
      for (const key of pair) options.push({key,end:i+2});
    }
    if (char==='ん') {
      if (i+1<word.length && !'あいうえおなにぬねのやゆよん'.includes(word[i+1])) {
        options.push({key:'n',end:i+1});
      }
      for (const key of ['nn',"n'",'xn']) options.push({key,end:i+1});
    } else {
      if (char==='っ' && edges[i+1]) {
        for (const next of edges[i+1]) {
          if (/^[^aeioun]/.test(next.key)) {
            options.push({key:next.key[0]+next.key,end:next.end});
            if (next.key.startsWith('ch')) options.push({key:'t'+next.key,end:next.end});
          }
        }
      }
      for (const key of choices[char]) options.push({key,end:i+1});
    }
    edges[i]=options;
    guide[i]=options[0].key+guide[options[0].end];
  }
  return function remaining(input) {
    function match(pos,rest) {
      if (!rest) return guide[pos];
      if (pos===word.length) return null;
      for (const {key,end} of edges[pos]) {
        if (key.startsWith(rest)) return key.slice(rest.length)+guide[end];
        if (rest.startsWith(key)) {
          const suffix=match(end,rest.slice(key.length));
          if (suffix!==null) return suffix;
        }
      }
      return null;
    }
    return match(0,input);
  };
}
