---
title: 站内搜索
layout: page
cover: https://r2.fatu.cn/Hexo/img/s1.png
---

<div class="search-page-wrap">
  <div class="search-input-box">
    <input id="search-input" type="text" placeholder="请输入关键词搜索文章…" />
    <button id="search-btn">搜索</button>
  </div>
  <div class="search-tip" id="search-tip">正在加载索引……</div>
  <div class="search-grid" id="search-result"></div>
  <div class="search-pagination" id="search-pagination"></div>
</div>

<script>
(function(){
  const PAGE_SIZE = 20;
  let searchData = null;
  let filteredList = [];
  let currentPage = 1;
  const inputEl = document.getElementById('search-input');
  const btnEl = document.getElementById('search-btn');
  const resultEl = document.getElementById('search-result');
  const tipEl = document.getElementById('search-tip');
  const paginationEl = document.getElementById('search-pagination');
  async function loadIndex(){
    try {
      const res = await fetch('/search.json');
      if (!res.ok) throw new Error('search.json 加载失败，状态码：' + res.status);
      searchData = await res.json();
      tipEl.innerText = "索引加载完成，可以搜索";
      const urlParams = new URLSearchParams(location.search);
      const q = urlParams.get('q');
      if (q) {
        inputEl.value = q;
        doSearch(q);
      }
    }catch(e){
      tipEl.innerText = "搜索索引加载失败：" + e.message;
      console.error(e);
    }
  }
  function highlightText(str, keyword){
    if (!keyword.trim()) return str;
    const reg = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return str.replace(reg, '<span class="search-highlight">$1</span>');
  }
  function buildCatLink(name, kw) {
    const url = `/categories/${encodeURIComponent(name)}/`;
    return `<a href="${url}" class="cat-tag cat-link">${highlightText(name, kw)}</a>`;
  }
  function buildTagLink(name, kw) {
    const url = `/tags/${encodeURIComponent(name)}/`;
    return `<a href="${url}" class="cat-tag tag-link">${highlightText(name, kw)}</a>`;
  }
  function renderList(){
    resultEl.innerHTML = '';
    const total = filteredList.length;
    const totalPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentPage > totalPage) currentPage = totalPage;
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageData = filteredList.slice(start, start + PAGE_SIZE);
    const kw = inputEl.value.trim();
    pageData.forEach(item=>{
      const coverHtml = item.cover
        ? `<div class="card-cover"><img src="${item.cover}" alt="${item.title}" loading="lazy"></div>`
        : `<div class="card-cover no-cover"></div>`;
      const catLinks = item.categories.map(c => buildCatLink(c, kw)).join('');
      const tagLinks = item.tags.map(t => buildTagLink(t, kw)).join('');
      const catTagHtml = catLinks + tagLinks;
      const shortExcerpt = item.excerpt.slice(0, 50);
      const div = document.createElement('div');
      div.className = "search-card";
      div.innerHTML = `
        ${coverHtml}
        <div class="card-body">
          <a class="card-title" href="${item.url}">${highlightText(item.title, kw)}</a>
          <div class="card-meta">${catTagHtml}</div>
          <div class="card-excerpt">${highlightText(shortExcerpt, kw)}…</div>
        </div>
      `;
      resultEl.appendChild(div);
    })
    renderPagination(total, totalPage);
    tipEl.innerText = `共找到 ${total} 条结果`;
  }
  function renderPagination(total, totalPage){
    paginationEl.innerHTML = '';
    if(totalPage <= 1) return;
    const prevBtn = document.createElement('button');
    prevBtn.innerText = '上一页';
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = ()=>{ currentPage--; renderList(); };
    paginationEl.appendChild(prevBtn);
    for(let i = 1; i <= totalPage; i++){
      const pageBtn = document.createElement('button');
      pageBtn.innerText = i;
      pageBtn.className = i === currentPage ? 'active' : '';
      pageBtn.onclick = ()=>{ currentPage = i; renderList(); };
      paginationEl.appendChild(pageBtn);
    }
    const nextBtn = document.createElement('button');
    nextBtn.innerText = '下一页';
    nextBtn.disabled = currentPage === totalPage;
    nextBtn.onclick = ()=>{ currentPage++; renderList(); };
    paginationEl.appendChild(nextBtn);
  }
  function doSearch(keyword){
    if (!searchData) {
      tipEl.innerText = "索引还没加载完成，请稍后再试";
      return;
    }
    const kw = keyword.trim().toLowerCase();
    filteredList = [];
    currentPage = 1;
    if (!kw) {
      tipEl.innerText = "请输入关键词";
      resultEl.innerHTML = '';
      paginationEl.innerHTML = '';
      return;
    }
    filteredList = searchData.filter(item=>{
      return item.title.toLowerCase().includes(kw) || item.content.toLowerCase().includes(kw);
    });
    renderList();
  }
  btnEl.addEventListener('click', ()=> doSearch(inputEl.value));
  inputEl.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter') doSearch(inputEl.value);
  })
  loadIndex();
})();
</script>
