// Elements
const principalEl = document.getElementById('principal');
const annualRateEl = document.getElementById('annualRate');
const tenureYearsEl = document.getElementById('tenureYears');
const tenureMonthsEl = document.getElementById('tenureMonths');
const calcBtn = document.getElementById('calcBtn');
const clearBtn = document.getElementById('clearBtn');
const downloadBtn = document.getElementById('downloadBtn');

const resultsSection = document.getElementById('results');
const emiEl = document.getElementById('emi');
const totalPaymentEl = document.getElementById('totalPayment');
const totalInterestEl = document.getElementById('totalInterest');
const scheduleBody = document.querySelector('#schedule tbody');

function numberToCurrency(n){
  return new Intl.NumberFormat('en-IN',{style:'currency', currency:'INR'}).format(n);
}

function calcEMI(principal, annualRatePercent, months){
  if(months <= 0) return {monthly:0, totalPay:0, totalInterest:0, schedule:[]};
  const monthlyRate = (annualRatePercent/100) / 12;
  let monthly;
  if(monthlyRate === 0){
    monthly = principal / months;
  } else {
    const r = monthlyRate;
    monthly = (principal * r * Math.pow(1+r, months)) / (Math.pow(1+r, months) - 1);
  }
  monthly = Number(monthly.toFixed(2));
  let balance = principal;
  const schedule = [];
  let totalInterest = 0;
  for(let i=1;i<=months;i++){
    const interest = Number((balance * (annualRatePercent/100) / 12).toFixed(2));
    let principalPart = Number((monthly - interest).toFixed(2));
    // final payment adjust
    if(i === months){
      principalPart = Number(balance.toFixed(2));
      monthly = Number((principalPart + interest).toFixed(2));
    }
    balance = Number((balance - principalPart).toFixed(2));
    totalInterest += interest;
    schedule.push({
      no: i,
      payment: monthly,
      principal: principalPart,
      interest,
      remaining: Math.max(balance,0)
    });
  }
  const totalPay = Number((principal + totalInterest).toFixed(2));
  return {
    monthly,
    totalPay,
    totalInterest: Number(totalInterest.toFixed(2)),
    schedule
  };
}

function renderResults(obj){
  emiEl.textContent = numberToCurrency(obj.monthly);
  totalPaymentEl.textContent = numberToCurrency(obj.totalPay);
  totalInterestEl.textContent = numberToCurrency(obj.totalInterest);

  scheduleBody.innerHTML = '';
  for(const row of obj.schedule){
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${row.no}</td>
      <td>${numberToCurrency(row.payment)}</td>
      <td>${numberToCurrency(row.principal)}</td>
      <td>${numberToCurrency(row.interest)}</td>
      <td>${numberToCurrency(row.remaining)}</td>`;
    scheduleBody.appendChild(tr);
  }
  resultsSection.classList.remove('hidden');
  downloadBtn.disabled = false;
}

function clearAll(){
  principalEl.value = annualRateEl.value = tenureYearsEl.value = tenureMonthsEl.value = '';
  scheduleBody.innerHTML = '';
  resultsSection.classList.add('hidden');
  downloadBtn.disabled = true;
}

function downloadCSV(schedule){
  const header = ['No','Payment','Principal','Interest','Remaining'];
  const rows = schedule.map(r => [r.no, r.payment, r.principal, r.interest, r.remaining]);
  const csv = [header, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'amortization.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* events */
calcBtn.addEventListener('click', ()=>{
  const principal = Number(principalEl.value) || 0;
  const annualRate = Number(annualRateEl.value) || 0;
  const years = Number(tenureYearsEl.value) || 0;
  const months = Number(tenureMonthsEl.value) || 0;
  const totalMonths = (years * 12) + months;
  if(principal <= 0 || totalMonths <= 0){
    alert('Please enter a valid principal and tenure.');
    return;
  }
  const res = calcEMI(principal, annualRate, totalMonths);
  renderResults(res);
});

clearBtn.addEventListener('click', clearAll);

downloadBtn.addEventListener('click', ()=>{
  const rows = Array.from(scheduleBody.querySelectorAll('tr')).map(tr=>{
    return Array.from(tr.children).map(td => td.textContent.replace(/[^0-9\.\-]/g,''));
  });
  if(rows.length === 0){ alert('No schedule to download'); return; }
  const header = ['No','Payment','Principal','Interest','Remaining'];
  const csv = [header, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'amortization.csv';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

/* show defaults for demo */
principalEl.value = 500000;
annualRateEl.value = 7.5;
tenureYearsEl.value = 10;
tenureMonthsEl.value = 0;