(() => {
  const base = new URL('.', document.currentScript.src);
  const labels = {
    products: '작품과 제품', projects: '전시와 협업', experiences: '체험 프로그램',
  };
  const projectCategories = new Set(['exhibition', 'design', 'space', 'research', 'media']);
  const productCategories = new Set(['works', 'jari', 'kits']);
  const kakao = 'https://pf.kakao.com/_pxmpxmX/chat';

  function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function imageUrl(path) {
    if (typeof path !== 'string' || !/^\/?assets\/(?:cms\/)?[^/?#\\]+\.(?:webp|jpeg|jpg|png|gif|avif)$/i.test(path)) return '';
    return new URL(path.replace(/^\//, ''), base).href;
  }

  function actionUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function applyImage(image, record) {
    const src = imageUrl(record.image);
    if (src && image.src !== src) {
      image.src = src;
      image.removeAttribute('srcset');
    }
    image.alt = record.image_alt || record.title;
  }

  function managedLink(group, id) {
    const url = new URL('item/', base);
    url.searchParams.set('group', group);
    url.searchParams.set('id', id);
    return url.href;
  }

  function newCard(group) {
    const card = create('a', group === 'projects' ? 'archive-row' : 'object-card');
    const photo = create('img');
    photo.loading = 'lazy';
    photo.decoding = 'async';
    const copy = create('div', group === 'projects' ? '' : 'object-caption');
    const content = group === 'projects' ? copy : create('div');
    content.append(create(group === 'projects' ? 'h2' : 'h3'), create('p'));
    if (content !== copy) copy.append(content);
    if (group === 'projects') card.append(create('span', 'archive-date'), photo, copy, create('b', '', '↗'));
    else {
      const figure = create('div', 'object-image');
      figure.append(photo, create('span', 'object-arrow', '↗'));
      card.append(figure, copy);
    }
    return card;
  }

  function updateList(list, group, records) {
    const originals = new Map(Array.from(list.querySelectorAll('[data-cms-id]'), card => [card.dataset.cmsId, card]));
    records.forEach(record => {
      if (group === 'products' && record.category !== list.dataset.cmsKind) return;
      const original = originals.get(record.id);
      const card = original || newCard(group);
      const head = card.querySelector('h2, h3');
      const summary = head?.parentElement.querySelector('p');
      if (head) head.textContent = record.title;
      if (summary) summary.textContent = record.summary || '';
      const image = card.querySelector('img');
      if (image) applyImage(image, record);
      if (group === 'projects') {
        card.dataset.category = record.category;
        card.querySelector('.archive-date').textContent = record.year || '제작 사례';
      }
      const badge = card.querySelector('.sale-badge, .status-tag, .object-status');
      if (badge && record.status) badge.textContent = record.status;
      if (original) originals.delete(record.id);
      else {
        card.href = managedLink(group, record.id);
        card.dataset.cmsId = record.id;
        list.append(card);
      }
    });
    originals.forEach(card => card.remove());
    if (group === 'projects') list.querySelector('.archive-filters [aria-pressed=true]')?.click();
  }

  function applyDetail(record) {
    const title = document.querySelector('.detail-page h1');
    const body = document.querySelector('.detail-description');
    if (title) title.textContent = record.title;
    if (body) body.textContent = record.body || record.summary || '';
    document.title = record.title + ' | 강화도령화문석';
    const existing = document.querySelector('.detail-image-stage img, .detail-art img');
    if (existing) applyImage(existing, record);
    const cta = document.querySelector('.detail-cta');
    const url = actionUrl(record.action_url);
    if (cta && url) cta.href = url;
    const specs = document.querySelector('.detail-page-copy dl');
    specs?.querySelectorAll('dt').forEach(label => {
      const value = {'규격': record.size, '소재': record.material, '구매 안내':record.status}[label.textContent.trim()];
      if (value && label.nextElementSibling?.tagName === 'DD') label.nextElementSibling.textContent = value;
    });
  }

  function showItem(record, group) {
    const wrap = document.querySelector('#cms-body');
    const status = document.querySelector('#cms-status');
    if (!record) {
      status.textContent = '공개된 콘텐츠를 찾을 수 없습니다.';
      return;
    }
    document.querySelector('main h1').textContent = record.title;
    document.title = record.title + ' | 강화도령화문석';
    status.hidden = true;
    const image = create('img', 'revision-photo');
    if (imageUrl(record.image)) {
      applyImage(image, record);
      wrap.append(image);
    }
    const specs = [record.material, record.size, record.details, record.year].filter(Boolean).join(' · ');
    if (specs) wrap.append(create('p', 'managed-specs', specs));
    const description = record.body || record.summary || '';
    description.split(/\n+/).filter(Boolean).forEach(p => wrap.append(create('p', '', p)));
    const links = create('div', 'review-links');
    const action = actionUrl(record.action_url);
    if (action) {
      const cta = create('a', 'line-link', group === 'products' ? '구매 및 문의' : '자세히 보기');
      cta.href = action;
      links.append(cta);
    }
    const chat = create('a', 'line-link', '카카오톡 문의');
    chat.href = kakao;
    links.append(chat);
    wrap.append(links);
  }

  function recordsFrom(rows, group) {
    if (!Array.isArray(rows)) throw new Error('콘텐츠 목록 형식이 올바르지 않습니다.');
    const seen = new Set();
    return rows.filter(row => {
      if (typeof row?.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.id)
          || typeof row.title !== 'string' || !row.title.trim() || seen.has(row.id)) return false;
      if (group === 'products' && !productCategories.has(row.category)) return false;
      if (group === 'projects' && !projectCategories.has(row.category)) return false;
      seen.add(row.id);
      return true;
    });
  }

  const list = document.querySelector('[data-cms-list]');
  const item = document.querySelector('#cms-status');
  const params = new URLSearchParams(location.search);
  const group = list?.dataset.cmsList || document.body.dataset.cmsGroup || (item && params.get('group'));
  if (!group || !Object.hasOwn(labels, group)) {
    if (item) item.textContent = '확인할 콘텐츠를 선택해 주세요.';
    return;
  }

  fetch(new URL('cms/' + group + '.json', base), { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('콘텐츠를 불러오지 못했습니다.');
      return response.json();
    })
    .then(data => {
      const records = recordsFrom(data, group);
      if (list) updateList(list, group, records);
      else if (item) showItem(records.find(record => record.id === params.get('id')), group);
      else {
        const record = records.find(entry => entry.id === document.body.dataset.cmsId);
        if (record) applyDetail(record);
      }
    })
    .catch(() => {
      if (item) item.textContent = '콘텐츠를 불러오지 못했습니다. 잠시 후 다시 열어 주세요.';
    });
})();
