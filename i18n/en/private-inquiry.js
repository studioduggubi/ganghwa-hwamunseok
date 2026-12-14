(() => {
  const params = new URLSearchParams(location.search);
  const form = document.querySelector('#inquiry-form');
  const review = document.querySelector('#inquiry-review');
  const preview = document.querySelector('#inquiry-body');
  const send = document.querySelector('#inquiry-send');
  const mailAddress = send.getAttribute('href');
  const stepWrite = document.querySelector('#step-write');
  const stepReview = document.querySelector('#step-review');
  const product = form.elements.namedItem('product');
  const purpose = form.elements.namedItem('purpose');
  const topics = { collaboration: '전시·협업', gugak: '국악 공연·연주', workshop: '기업·단체 워크숍', bespoke: '맞춤 제작' };
  const purposeLabels = {"전시·협업": "Exhibitions & Collaborations", "국악 공연·연주": "Gugak performances", "기업·단체 워크숍": "Corporate & group workshops", "맞춤 제작": "Custom commissions", "집에서 실사용": "For everyday use at home", "집에 장식": "To display at home", "선물": "As a gift", "매장·사무실": "For a shop or office", "아직 고민 중": "Still deciding"};
  const requestedProduct = (params.get('product') || '').toUpperCase();
  const requestedPurpose = topics[params.get('purpose')];
  if ([...product.options].some(option => option.value === requestedProduct)) product.value = requestedProduct;
  if (requestedPurpose) purpose.value = requestedPurpose;
  const gugak = document.querySelector('#inquiry-gugak');
  function updateGugak() {
    const active = purpose.value === topics.gugak || product.value === 'GUGAK';
    gugak.hidden = !active;
    gugak.disabled = !active;
  }
  form.addEventListener('change', updateGugak);
  updateGugak();
  if (product.value) document.querySelector('#product-note').textContent = "We selected the item you were viewing. You can change it here.";

  const fields = [['name',"Name/Organization"],['contact',"Response/Contact Information"],['product',"Products"],['purpose',"Purpose of Use"],['space',"Space & Usage"],['size',"Preferred dimensions"],['quantity',"Quantity"],['timing',"Hope Date"],
                  ['performers',"Number of performers"],['stage_size',"Overall stage dimensions"],
                  ['performance_date',"Performance date"],['load_in_date',"Requested load-in date"],['message',"Additional inquiries:"]];
  form.addEventListener('submit', event => {
    event.preventDefault();
    const draft = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    if (!draft.name || !draft.contact) {
      const field = form.elements.namedItem(!draft.name ? 'name' : 'contact');
      field.value = '';
      form.reportValidity();
      return;
    }
    draft.product = product.value ? product.selectedOptions[0].textContent.trim() : '';
    preview.value = fields.filter(([key]) => draft[key]).map(([key, title]) => title + '  ' + (key === 'purpose' ? (purposeLabels[draft[key]] || draft[key]) : draft[key])).join('\n');
    form.hidden = true;
    review.hidden = false;
    const subject = encodeURIComponent("Ganghwa Doryeong Hwamunseok — Inquiry");
    send.href = mailAddress + '?subject=' + subject + '&body=' + encodeURIComponent(preview.value);
    stepWrite.removeAttribute('aria-current');
    stepReview.setAttribute('aria-current', 'step');
    document.querySelector('#review-title').focus();
  });

  document.querySelector('#inquiry-edit').addEventListener('click', () => {
    review.hidden = true;
    form.hidden = false;
    stepReview.removeAttribute('aria-current');
    stepWrite.setAttribute('aria-current', 'step');
    product.focus();
  });

  document.querySelector('#inquiry-fields').disabled = false;
})();
