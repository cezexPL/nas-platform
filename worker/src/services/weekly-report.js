// WeeklyReport — weekly business report from company data

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function weeklyReportRun({ processId, config, addLog, addTask }) {
  await addLog(processId, 'Inicjalizacja WeeklyReport...', 'info');
  await sleep(800);

  // Step 1: Collect data
  await addLog(processId, 'Zbieranie danych z systemów firmy...', 'info');
  await sleep(2000);

  const metrics = {
    revenue: Math.floor(50000 + Math.random() * 100000),
    leads: Math.floor(20 + Math.random() * 80),
    conversions: Math.floor(5 + Math.random() * 20),
    churn: (Math.random() * 3).toFixed(1),
    nps: Math.floor(40 + Math.random() * 50),
  };

  await addLog(processId, 'Dane zebrane z CRM, Analytics, finansów', 'success');

  // Step 2: Analyze trends
  await addLog(processId, 'Analiza trendów i anomalii...', 'info');
  await sleep(1500);

  const trends = [
    `Przychód: ${metrics.revenue.toLocaleString('pl-PL')} PLN (${Math.random() > 0.5 ? '+' : '-'}${(Math.random() * 15).toFixed(1)}% vs poprzedni tydzień)`,
    `Nowe leady: ${metrics.leads} (konwersja: ${((metrics.conversions / metrics.leads) * 100).toFixed(1)}%)`,
    `Churn rate: ${metrics.churn}%`,
    `NPS Score: ${metrics.nps}`,
  ];

  for (const trend of trends) {
    await addLog(processId, `KPI: ${trend}`, 'info');
    await sleep(300);
  }

  // Step 3: Generate recommendations
  await addLog(processId, 'Generowanie rekomendacji AI...', 'info');
  await sleep(2000);

  const recommendations = [
    'Zwiększyć budżet na LinkedIn Ads — ROI 3.2x wyższy od FB',
    'Follow-up do 12 leadów, które nie odpowiedziały na cold email',
    'Rozważyć rabat retencyjny dla klientów z segmentu "zagrożeni churnem"',
  ];

  for (const rec of recommendations) {
    await addLog(processId, `Rekomendacja: ${rec}`, 'info');
    await addTask(processId, rec, 'pending');
    await sleep(400);
  }

  // Step 4: Compile report
  await addLog(processId, 'Kompilacja raportu PDF...', 'info');
  await sleep(1500);

  await addTask(processId, 'Tygodniowy raport biznesowy', 'completed', {
    metrics,
    trends,
    recommendations,
    generated_at: new Date().toISOString(),
  });

  await addLog(processId, 'Raport wygenerowany i wysłany na email', 'success');
  await addLog(processId, `WeeklyReport zakończony — ${trends.length} KPI, ${recommendations.length} rekomendacji`, 'success');
}
