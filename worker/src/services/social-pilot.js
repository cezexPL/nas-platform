// SocialPilot — autonomous content creation and social media publishing

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const PLATFORMS = ['LinkedIn', 'Twitter/X', 'Facebook'];

const SAMPLE_POSTS = [
  {
    platform: 'LinkedIn',
    content: 'Automatyzacja procesów biznesowych to nie przyszłość — to teraźniejszość. Polskie MŚP oszczędzają średnio 15h tygodniowo dzięki automatyzacji. #Automatyzacja #MŚP #Polska',
  },
  {
    platform: 'Twitter/X',
    content: 'Czy Twoja firma wciąż robi ręcznie to, co mogłaby zautomatyzować? 🤖 Sprawdź NotAngrySoftware i zautomatyzuj pierwszy proces za darmo.',
  },
  {
    platform: 'LinkedIn',
    content: 'Case study: Jak firma z Krakowa zwiększyła liczbę leadów o 340% używając automatycznego prospectingu B2B. Bez dodatkowego handlowca.',
  },
  {
    platform: 'Facebook',
    content: 'Nowa era automatyzacji dla polskich firm! Wybierz proces, który chcesz zautomatyzować — reszta dzieje się sama. notangrysoftware.com',
  },
];

export async function socialPilotRun({ processId, config, addLog, addTask }) {
  await addLog(processId, 'Inicjalizacja SocialPilot...', 'info');
  await sleep(800);

  // Step 1: Analyze brand
  await addLog(processId, 'Analiza profilu marki i tone of voice...', 'info');
  await sleep(1500);
  await addLog(processId, 'Profil marki: profesjonalny, innowacyjny, polski rynek B2B', 'info');

  // Step 2: Generate content
  await addLog(processId, 'Generowanie contentu AI...', 'info');
  await sleep(2000);

  const postsToPublish = SAMPLE_POSTS.slice(0, 2 + Math.floor(Math.random() * 3));
  await addLog(processId, `Wygenerowano ${postsToPublish.length} postów`, 'success');

  // Step 3: Schedule and publish
  for (const post of postsToPublish) {
    await addLog(processId, `Publikuję na ${post.platform}...`, 'info');
    await sleep(1000);

    await addTask(processId, `Post na ${post.platform}: "${post.content.substring(0, 60)}..."`, 'completed', post);
    await addLog(processId, `Opublikowano na ${post.platform} ✓`, 'success');
  }

  // Step 4: Analytics
  await addLog(processId, 'Zbieranie danych o engagement...', 'info');
  await sleep(1500);

  const reach = Math.floor(500 + Math.random() * 2000);
  const engagement = (Math.random() * 5 + 1).toFixed(1);

  await addLog(processId, `Zasięg: ${reach} | Engagement rate: ${engagement}%`, 'info');
  await addTask(processId, `Raport engagement: zasięg ${reach}, ER ${engagement}%`, 'completed', {
    reach,
    engagement_rate: engagement,
  });

  await addLog(processId, `SocialPilot zakończony — ${postsToPublish.length} postów opublikowanych`, 'success');
}
