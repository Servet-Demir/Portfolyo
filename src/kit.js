import { useEffect, useState } from 'react'

// Interface words the versions share (content itself stays in data.js).
export const ui = {
  tr: {
    copy: 'E-postayı kopyala',
    copied: 'Kopyalandı',
    openGithub: 'GitHub profilini aç',
    openLinkedin: 'LinkedIn profilini aç',
    hat: 'Tıkla, şapka değiştir',
    mascotLabel: 'Servet’in voxel avatarı, SameDesk’ten',
    popup: 'Açılır kitap sahnesi: Ankara’da bir masa, laptop, lamba ve Servet’in kağıt figürü',
    pullTab: 'Akşam yap',
    openLetter: 'Zarfı aç',
    closeLetter: 'Zarfı kapat',
    letterTo: 'Servet’e bir mektup',
    eggHats: 'Şapka koleksiyonum geniş, merak etme.',
    eggAllHats: 'Hepsini denedin. Bence ilki daha iyiydi.',
    konami: 'Hile kodu kabul edildi: +30 can. Yine de bir staja ihtiyacım var.',
    note: 'Bu sayfanın arkasına not düşmüşsün. Kağıttan uçak yapmayı da bilirim; bir de staj bulursam tamamdır.',
    built: 'React ve Three.js ile yaptım. Avatar SameDesk’ten.',
    toTop: 'Başa dön',
    puppetLabel: 'Kağıt Servet: tıkla, bir şey söylesin',
    pokes: ['Kağıttan yapıldım, dikkat et, yırtılırım.', 'Pimlerimden tutup çevirme, başım döner.', 'Bu defterdeki her şeyi ben kestim, ben yapıştırdım.'],
    talk: {
      hero: 'Merhaba, ben Servet. Gel, defterimi birlikte gezelim.',
      desk: 'Bu benim masam. Parçaları sürükleyebilirsin.',
      samedesk: 'SameDesk’in 3D odaları, avatar atölyesi ve arayüzünün önemli bir bölümü benden.',
      'pts-api': 'Maaşı hesaplayan bir Spring Boot API’si; stajda yazdım.',
      'pts-ui': 'Aynı sistemin React yüzü, API’ye Axios ile bağlanıyor.',
      exp0: 'ISSD’de Personel Takip Sistemi üzerinde çalıştım.',
      exp1: 'IPB’de bir eğitim platformunun verisiyle uğraştım.',
      exp2: 'Üçüncü sınıftayım; ortalamam 3,60.',
      tag0: 'Arka uç: Java ve Spring Boot.',
      tag1: 'Ön yüz: React, Vite, biraz da Three.js.',
      tag2: 'Git, GitHub, Postman; her gün elimde.',
      tag3: 'İngilizcem B2.',
      gpa: 'Dört üzerinden 3,60.',
      certs: 'Sertifikaların çoğunu buradan doğrulayabilirsin.',
      github: 'Bu kareler bir yıllık GitHub katkılarım; koyusu yoğun gün.',
      contact: 'Mektup açıldı. Staj için yaz, konuşalım.',
    },
    breakSeal: 'Mührü kır, zarfı aç',
    secretTitle: 'Bir not buldun',
    close: 'Kapat',
    soundOn: 'Kağıt seslerini aç',
    soundOff: 'Kağıt seslerini kapat',
    resetPieces: 'Parçaları yerine koy',
    dragHint: 'Masadaki parçaları sürükle.',
    says: {
      '': 'Merhaba, ben Servet. Bu avatarı SameDesk için ben yaptım.',
      projects: 'SameDesk’in 3D odalarını ben yaptım, bir bak.',
      experience: 'İki staj, bir okul.',
      skills: 'Her gün kullandığım araçlar bunlar.',
      contact: 'Staj için yaz, konuşalım.',
    },
  },
  en: {
    copy: 'Copy email',
    copied: 'Copied',
    openGithub: 'Open GitHub profile',
    openLinkedin: 'Open LinkedIn profile',
    popup: 'A pop-up book scene: a desk in Ankara, a laptop, a lamp and a paper figure of Servet',
    pullTab: 'Make it evening',
    openLetter: 'Open the envelope',
    closeLetter: 'Close the envelope',
    letterTo: 'A letter to Servet',
    eggHats: 'I have plenty of hats, don’t worry.',
    eggAllHats: 'You tried them all. I liked the first one best.',
    konami: 'Cheat code accepted: +30 lives. I still need an internship though.',
    note: 'You found a note behind the page. I can fold a paper plane too; an internship would complete the set.',
    built: 'Built with React and Three.js. The avatar comes from SameDesk.',
    toTop: 'Back to top',
    puppetLabel: 'Paper Servet: click him to hear a line',
    pokes: ['I’m made of paper, careful, I tear.', 'Don’t spin me by my pins, I get dizzy.', 'I cut and glued everything in this notebook.'],
    talk: {
      hero: 'Hi, I’m Servet. Come and look through my notebook.',
      desk: 'This is my desk. You can drag the pieces.',
      samedesk: 'I built SameDesk’s 3D rooms, its avatar workshop and a good part of its interface.',
      'pts-api': 'A Spring Boot API that works out the payroll; I wrote it as an intern.',
      'pts-ui': 'The same system’s React face, talking to the API through Axios.',
      exp0: 'At ISSD I worked on a staff tracking system.',
      exp1: 'At IPB I worked with a learning platform’s data.',
      exp2: 'Third year; my GPA is 3.60.',
      tag0: 'Back end: Java and Spring Boot.',
      tag1: 'Front end: React, Vite, and some Three.js.',
      tag2: 'Git, GitHub, Postman, every day.',
      tag3: 'My English is B2.',
      gpa: '3.60 out of 4.',
      certs: 'You can verify most of these certificates right here.',
      github: 'These squares are a year of my GitHub work; darker means busier.',
      contact: 'The letter is open. Write about an internship, let’s talk.',
    },
    breakSeal: 'Break the seal, open the envelope',
    secretTitle: 'You found a note',
    close: 'Close',
    soundOn: 'Turn paper sounds on',
    soundOff: 'Turn paper sounds off',
    resetPieces: 'Put the pieces back',
    dragHint: 'Drag the pieces on the desk.',
    hat: 'Click to change the hat',
    mascotLabel: 'Servet’s voxel avatar, from SameDesk',
    says: {
      '': 'Hi, I’m Servet. I built this avatar for SameDesk.',
      projects: 'I built the 3D rooms in SameDesk, take a look.',
      experience: 'Two internships and a school.',
      skills: 'The tools I use every day.',
      contact: 'Write about an internship, let’s talk.',
    },
  },
}

export const roomSrc = (room, evening) => `/samedesk/${room}-people${evening ? '-evening' : ''}.webp`


export function useCopy() {
  const [done, setDone] = useState(false)
  const copy = (text) =>
    navigator.clipboard?.writeText(text).then(() => {
      setDone(true)
      setTimeout(() => setDone(false), 1600)
    })
  return [done, copy]
}

// The Konami code (up up down down left right left right b a) calls fn once per entry.
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
export function useKonami(fn) {
  useEffect(() => {
    let i = 0
    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      i = k === KONAMI[i] ? i + 1 : k === KONAMI[0] ? 1 : 0
      if (i === KONAMI.length) {
        i = 0
        fn()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [fn])
}
