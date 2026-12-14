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
  const topics = { collaboration: '전시·디자인 협업', gugak: '국악 공연 및 연주', workshop: '기업·단체 워크숍', bespoke: '맞춤 제작' };
  const requestedProduct = (params.get('product') || '').toUpperCase();
  const requestedPurpose = topics[params.get('purpose')];
  if ([...product.options].some(option => option.value === requestedProduct)) product.value = requestedProduct;
  if (requestedPurpose) purpose.value = requestedPurpose;
  const gugak = document.querySelector('#inquiry-gugak');
  function updateGugak() {
    const active = purpose.value === topics.gugak || product.value === 'GUGAK';
    gugak.hidden = !active;
    gugak.disabled = !active;
    document.querySelector('#space-photo-note').hidden = purpose.value !== '건축·인테리어';
  }
  form.addEventListener('change', updateGugak);
  updateGugak();
  if (product.value) document.querySelector('#product-note').textContent = '보고 계시던 제품을 선택해 두었습니다. 변경하셔도 됩니다.';

  const fields = [['name','이름·단체'],['contact','회신 연락처'],['product','제품'],['purpose','사용 목적'],['space','공간·사용 방식'],['size','희망 규격'],['quantity','수량'],['timing','희망 일정'],
                  ['performance_name','공연명'],['performers','연주 인원'],['stage_size','무대 전체 크기'],
                  ['performance_date','공연 날짜'],['load_in_date','반입 희망일'],['message','추가 문의']];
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
    preview.value = fields.filter(([key]) => draft[key]).map(([key, title]) => title + '  ' + draft[key]).join('\n');
    form.hidden = true;
    review.hidden = false;
    const subject = encodeURIComponent('강화도령화문석 상담 문의');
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
