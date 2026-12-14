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
  const purposeLabels = {"전시·협업": "展覽與合作", "국악 공연·연주": "韓國傳統音樂演出", "기업·단체 워크숍": "企業與團體工作坊", "맞춤 제작": "客製訂製", "집에서 실사용": "居家日常使用", "집에 장식": "居家布置", "선물": "送禮", "매장·사무실": "店面或辦公室", "아직 고민 중": "還在考慮"};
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
  if (product.value) document.querySelector('#product-note').textContent = "已選取您剛瀏覽的商品，您可以再修改。";

  const fields = [['name',"名字·團體"],['contact',"回覆聯絡方式"],['product',"產品"],['purpose',"使用目的"],['space',"空間佈局·使用方式"],['size',"希望尺寸"],['quantity',"數量"],['timing',"希望 日期"],
                  ['performers',"演出人數"],['stage_size',"舞臺整體尺寸"],
                  ['performance_date',"演出日期"],['load_in_date',"希望進場日期"],['message',"額外問題/詢問"]];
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
    const subject = encodeURIComponent("江華少爺花紋席洽詢");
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
