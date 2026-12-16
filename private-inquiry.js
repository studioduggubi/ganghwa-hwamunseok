(() => {
  const params = new URLSearchParams(location.search);
  const base = new URL('.', document.currentScript.src);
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
    const active = purpose.value === topics.gugak || (!purpose.value && product.value === 'GUGAK');
    gugak.hidden = !active;
    gugak.disabled = !active;
    const space = purpose.value === '건축·인테리어';
    document.querySelector('#space-photo-note').hidden = !space;
    if (space) form.querySelector('.inquiry-details').open = true;
  }
  form.addEventListener('change', updateGugak);
  updateGugak();
  if (product.value) document.querySelector('#product-note').textContent = '보고 계시던 제품을 선택해 두었습니다. 변경하셔도 됩니다.';

  // Keep newly published works selectable even before the next static build.
  let chosenByVisitor = false;
  product.addEventListener('change', () => {
    chosenByVisitor = true;
    document.querySelector('#product-note').textContent = '정해진 작품이 없어도 괜찮습니다.';
  });
  fetch(new URL('cms/products.json', base), {cache: 'no-cache'})
    .then(response => response.ok ? response.json() : [])
    .then(records => {
      if (!Array.isArray(records)) return;
      const groups = {works: '화문석', jari: '자리 시리즈', kits: 'DIY 키트'};
      for (const item of records) {
        if (!item || !Object.hasOwn(groups, item.category) || typeof item.title !== 'string' ||
            !item.title.trim() || typeof item.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) continue;
        const key = item.id.toUpperCase();
        if (key === 'GUGAK') continue;
        const old = [...product.options].find(o => o.value === key);
        if (old) old.textContent = item.title;
        else {
          const group = [...product.querySelectorAll('optgroup')].find(o => o.label === groups[item.category]);
          (group || product).append(new Option(item.title, key));
        }
        if (requestedProduct === key && !chosenByVisitor) {
          product.value = key;
          document.querySelector('#product-note').textContent = '보고 계시던 제품을 선택해 두었습니다. 변경하셔도 됩니다.';
        }
      }
    }).catch(() => {});
  const fields = [['name','이름·단체'],['contact','회신 연락처'],['product','제품'],['purpose','사용 목적'],['space','공간·사용 방식'],['size','희망 규격'],['quantity','수량'],['timing','희망 일정'],
                  ['performance_name','공연명'],['performers','연주 인원'],['stage_size','무대 전체 크기'],
                  ['performance_date','공연 날짜'],['load_in_date','납품·반입 희망일'],['message','추가 문의']];
  const feedback = document.querySelector('#copy-feedback');
  document.querySelector('#copy-inquiry').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      feedback.textContent = '복사했습니다. 카카오톡 채팅창에 붙여넣고 전송해 주세요.';
    } catch {
      preview.focus();
      preview.select();
      feedback.textContent = '자동 복사가 되지 않았습니다. 선택된 내용을 직접 복사해 주세요.';
    }
  });

  form.addEventListener('submit', event => {
    feedback.textContent = '';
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
