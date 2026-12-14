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
  const purposeLabels = {"전시·협업": "展示・コラボレーション", "국악 공연·연주": "国楽公演・演奏", "기업·단체 워크숍": "企業・団体向けワークショップ", "맞춤 제작": "オーダーメイド制作", "집에서 실사용": "自宅で日常的に使う", "집에 장식": "自宅のインテリア", "선물": "贈り物", "매장·사무실": "店舗・オフィス", "아직 고민 중": "検討中"};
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
  if (product.value) document.querySelector('#product-note').textContent = "ご覧になっていた商品を選択しました。変更もできます。";

  const fields = [['name',"名前・団体"],['contact',"返信用連絡先"],['product',"製品"],['purpose',"使用目的"],['space',"空間・利用方法"],['size',"ご希望のサイズ"],['quantity',"数量"],['timing',"希望の日程"],
                  ['performers',"演奏者数"],['stage_size',"舞台全体の寸法"],
                  ['performance_date',"公演日"],['load_in_date',"希望搬入日"],['message',"追加のお問い合わせについては、以下の通りです。"]];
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
    const subject = encodeURIComponent("江華トリョン花紋席へのお問い合わせ");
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
