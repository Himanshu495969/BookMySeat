document.addEventListener('DOMContentLoaded',()=>{
    const logos=['/images/incubyte-logo.png','/images/chatgpt-logo.svg','/images/airtel-logo.jpg','/images/reliance-trends.png','/images/visa-logo.svg'];
    document.querySelectorAll('#sponsors-track > div > div').forEach((tile,index)=>{
      if(!logos[index]) return;
      const image=document.createElement('img'); image.src=logos[index]; image.alt='Sponsor logo'; image.className='sponsor-logo';
      tile.innerHTML=''; tile.appendChild(image);
    });
    document.title='BookMySeat — event ticket booking';
    const brand=document.querySelector('header nav > div');
    if(brand) brand.setAttribute('aria-label','BookMySeat');
    document.querySelectorAll('button').forEach(button=>{if(button.textContent.includes('ENTER BOOKMYSEAT')) button.textContent='ENTER BOOKMYSEAT'});
    const partnerLabel=document.querySelector('body > section p');
    if(partnerLabel) partnerLabel.textContent='COMPANY PARTNERS';
    const partnerHeading=document.querySelector('body > section h2');
    if(partnerHeading) partnerHeading.textContent='COMPANY PARTNERS';
    const partnerNote=document.querySelector('body > section > div > p:last-child');
    if(partnerNote) partnerNote.textContent='Demo company partner wall — names and marks are placeholders, not official endorsements.';
    const footer=document.querySelector('footer');
    if(footer) footer.textContent='BOOKMYSEAT // EVENT TICKET BOOKING · Built for the Event Ticket Booking kata';
  });
  if(window.location.hash==='#partners') setTimeout(()=>document.getElementById('partners')?.scrollIntoView({block:'start'}),1500);
