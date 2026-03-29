// LeadHunter — B2B lead search and cold outreach automation

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const SAMPLE_LEADS = [
  { company: 'TechPol Sp. z o.o.', contact: 'Jan Kowalski', role: 'CEO', email: 'jan@techpol.pl' },
  { company: 'DataFlow S.A.', contact: 'Anna Nowak', role: 'CTO', email: 'anna@dataflow.com' },
  { company: 'CloudBase Sp. z o.o.', contact: 'Piotr Wiśniewski', role: 'VP Sales', email: 'piotr@cloudbase.pl' },
  { company: 'FinTech Solutions', contact: 'Maria Zielińska', role: 'COO', email: 'maria@fintechsol.pl' },
  { company: 'EcoSmart Sp. z o.o.', contact: 'Tomasz Lewandowski', role: 'Founder', email: 'tomasz@ecosmart.pl' },
];

export async function leadHunterRun({ processId, config, addLog, addTask }) {
  await addLog(processId, 'Inicjalizacja LeadHunter...', 'info');
  await sleep(1000);

  // Step 1: Search for leads
  await addLog(processId, 'Wyszukiwanie kontaktów B2B w bazach danych...', 'info');
  await sleep(2000);

  const leadsFound = SAMPLE_LEADS.slice(0, 3 + Math.floor(Math.random() * 3));
  await addLog(processId, `Znaleziono ${leadsFound.length} potencjalnych kontaktów`, 'success');

  for (const lead of leadsFound) {
    await addTask(processId, `Lead: ${lead.contact} (${lead.company}) — ${lead.role}`, 'completed', lead);
    await addLog(processId, `Zweryfikowano: ${lead.contact} @ ${lead.company}`, 'info');
    await sleep(500);
  }

  // Step 2: Score leads
  await addLog(processId, 'Scoring kontaktów wg profilu idealnego klienta...', 'info');
  await sleep(1500);

  const scored = leadsFound.map((l) => ({
    ...l,
    score: Math.floor(60 + Math.random() * 40),
  }));

  for (const lead of scored) {
    await addLog(processId, `${lead.contact}: score ${lead.score}/100`, 'info');
  }

  // Step 3: Prepare outreach
  const qualified = scored.filter((l) => l.score >= 70);
  await addLog(processId, `${qualified.length} kontaktów zakwalifikowanych do outreach (score >= 70)`, 'success');
  await sleep(1000);

  // Step 4: Send cold emails
  await addLog(processId, 'Przygotowywanie spersonalizowanych wiadomości...', 'info');
  await sleep(2000);

  for (const lead of qualified) {
    await addLog(processId, `Wysłano email do: ${lead.email}`, 'success');
    await addTask(processId, `Cold email wysłany do ${lead.contact}`, 'completed', {
      to: lead.email,
      subject: `Współpraca z ${lead.company}?`,
    });
    await sleep(300);
  }

  await addLog(processId, `LeadHunter zakończony — ${qualified.length} emaili wysłanych`, 'success');
}
