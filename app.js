
(function(){
  function qs(sel, root=document){ return root.querySelector(sel); }
  function qsa(sel, root=document){ return [...root.querySelectorAll(sel)]; }
  function esc(v){
    return String(v ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  }
  const ICONS = {
    dashboard:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    plus:'<path d="M12 5v14"/><path d="M5 12h14"/>',
    brain:'<path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v.2A3.5 3.5 0 0 0 5.5 11H5a3 3 0 0 0 0 6h.5A3.5 3.5 0 0 0 12 18.5V4.5A2.5 2.5 0 0 0 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 1 17 4.5v.2A3.5 3.5 0 0 1 18.5 11h.5a3 3 0 0 1 0 6h-.5A3.5 3.5 0 0 1 12 18.5V4.5A2.5 2.5 0 0 1 14.5 2Z"/>',
    car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18.4 6.6A2 2 0 0 0 16.6 5H7.4a2 2 0 0 0-1.8 1.1L3.5 11.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 11h14"/>',
    money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
    receipt:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',
    chart:'<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="5" width="3" height="12"/>',
    settings:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.51a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/>',
    database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
    sync:'<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M16 8h5V3"/>',
    menu:'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    bell:'<path d="M10 21h4"/><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/>',
    print:'<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
    transfer:'<path d="M17 3l4 4-4 4"/><path d="M3 7h18"/><path d="M7 21l-4-4 4-4"/><path d="M21 17H3"/>',
    ban:'<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
    wallet:'<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v14a2 2 0 0 0 2 2h14v-6"/><path d="M18 12h4v4h-4a2 2 0 0 1 0-4Z"/>',
    alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/>',
    flag:'<path d="M4 22V4"/><path d="M4 4h14l-2 5 2 5H4"/>',
    tag:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8Z"/><circle cx="7" cy="7" r="1"/>',
    scale:'<path d="m16 16 3-8 3 8c-.9.7-1.9 1-3 1s-2.1-.3-3-1Z"/><path d="m2 16 3-8 3 8c-.9.7-1.9 1-3 1s-2.1-.3-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 8h18"/>',
    home:'<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>'
  };
  function icon(name, cls=""){
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.file}</svg>`;
  }
  function applyTableLabels(){
    document.querySelectorAll("table").forEach(table=>{
      const headers = [...table.querySelectorAll("thead th")].map(th=>th.textContent.trim());
      table.querySelectorAll("tbody tr").forEach(tr=>{
        [...tr.children].forEach((td,i)=>{
          if(headers[i]) td.setAttribute("data-label", headers[i]);
        });
      });
    });
  }
  function money(v){
    const cur = Store.settings().currency || "₪";
    return new Intl.NumberFormat("ar", {maximumFractionDigits:2}).format(Number(v||0)) + " " + cur;
  }
  function date(v){
    if(!v) return "-";
    try{return new Date(v).toLocaleDateString("ar");}catch(e){return v;}
  }
  function datetime(v){
    if(!v) return "-";
    try{return new Date(v).toLocaleString("ar");}catch(e){return v;}
  }
  function params(){ return new URLSearchParams(location.search); }
  function statusInfo(value){
    return Store.constants.STATUS.find(s => s.value === value) || Store.constants.STATUS[0];
  }
  function statusBadge(value){
    const s = statusInfo(value);
    return `<span class="status-badge ${s.cls}">${esc(s.label)}</span>`;
  }
  function studentName(id){
    const s = Store.student(id);
    return s ? s.fullName : "طالب غير محدد";
  }
  function fillSelect(select, rows, selected, placeholder){
    if(!select) return;
    select.innerHTML = (placeholder ? `<option value="">${esc(placeholder)}</option>` : "") +
      rows.map(r => {
        const value = typeof r === "object" ? r.value : r;
        const label = typeof r === "object" ? r.label : r;
        return `<option value="${esc(value)}" ${String(selected)===String(value)?"selected":""}>${esc(label)}</option>`;
      }).join("");
    setTimeout(()=>enhanceSelect(select), 0);
  }
  function enhanceSelect(select){
    if(!select || select.dataset.smart === "off") return;
    if(select.dataset.enhancing === "1") return;
    select.dataset.enhancing = "1";
    try{
      if(select._smartWrapper) select._smartWrapper.remove();
      select.classList.add("select-native-hidden");
      const wrapper = document.createElement("div");
      wrapper.className = "smart-select";
      select._smartWrapper = wrapper;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "smart-select-btn";
      const current = select.options[select.selectedIndex];
      button.innerHTML = `<span>${esc(current ? current.textContent : "اختر")}</span>${icon("chevron","sm")}`;
      const menu = document.createElement("div");
      menu.className = "smart-select-menu";
      menu.innerHTML = `<input class="smart-select-search" type="search" placeholder="بحث داخل القائمة..."><div class="smart-select-options"></div>`;
      wrapper.appendChild(button);
      wrapper.appendChild(menu);
      select.insertAdjacentElement("afterend", wrapper);

      const search = menu.querySelector(".smart-select-search");
      const optionsBox = menu.querySelector(".smart-select-options");

      function renderOptions(q=""){
        const query = q.trim().toLowerCase();
        const opts = [...select.options].filter(opt => !query || opt.textContent.toLowerCase().includes(query) || opt.value.toLowerCase().includes(query));
        const limited = opts.slice(0, 80);
        optionsBox.innerHTML = limited.map(opt => `<button type="button" class="smart-option ${opt.selected ? "selected" : ""}" data-value="${esc(opt.value)}">${esc(opt.textContent)}</button>`).join("") +
          (opts.length > 80 ? `<div class="smart-option-note">تم عرض 80 نتيجة من ${opts.length}، اكتب للبحث بدقة أكثر</div>` : "");
      }

      function syncLabel(){
        const selected = select.options[select.selectedIndex];
        button.querySelector("span").textContent = selected ? selected.textContent : "اختر";
      }

      button.addEventListener("click", (e)=>{
        e.stopPropagation();
        document.querySelectorAll(".smart-select.open").forEach(el => { if(el !== wrapper) el.classList.remove("open"); });
        wrapper.classList.toggle("open");
        renderOptions("");
        setTimeout(()=>search.focus(), 30);
      });
      search.addEventListener("input", ()=>renderOptions(search.value));
      optionsBox.addEventListener("click", e=>{
        const optBtn = e.target.closest(".smart-option");
        if(!optBtn) return;
        select.value = optBtn.dataset.value;
        select.dispatchEvent(new Event("input", {bubbles:true}));
        select.dispatchEvent(new Event("change", {bubbles:true}));
        syncLabel();
        wrapper.classList.remove("open");
      });
      select.addEventListener("change", syncLabel);
      select.dataset.enhancing = "0";
    }catch(err){
      select.dataset.enhancing = "0";
    }
  }

  function enhanceSelects(){
    qsa("select").forEach(enhanceSelect);
  }

  document.addEventListener("click", e=>{
    if(!e.target.closest(".smart-select")){
      document.querySelectorAll(".smart-select.open").forEach(el => el.classList.remove("open"));
    }
    if(!e.target.closest(".alerts-panel") && !e.target.closest("#alertBtn")){
      const panel = qs("#alertsPanel");
      if(panel) panel.classList.remove("open");
    }
  });

  function buildAlerts(){
    const alerts = [];
    if(!window.Store) return alerts;
    Store.students().forEach(s=>{
      const sum = Store.financeSummary(s.id);
      if(sum.remaining > 0){
        alerts.push({title:"رصيد متبقي", body:`${s.fullName} عليه ${money(sum.remaining)}`, href:`student-profile.html?id=${s.id}`, type:"money"});
      }
      if(s.status === "theory"){
        alerts.push({title:"متابعة النظري", body:`${s.fullName} بانتظار موعد أو نتيجة`, href:`theory.html?student=${s.id}`, type:"theory"});
      }
      if(s.status === "transfer_requested"){
        alerts.push({title:"طلب انتقال", body:`${s.fullName} ضمن قائمة طلبات الانتقال`, href:`transfer-requests.html`, type:"transfer"});
      }
    });
    return alerts;
  }

  function renderAlertsPanel(){
    let panel = qs("#alertsPanel");
    if(!panel){
      panel = document.createElement("div");
      panel.id = "alertsPanel";
      panel.className = "alerts-panel";
      document.body.appendChild(panel);
    }
    const rows = buildAlerts();
    panel.innerHTML = `<div class="alerts-head"><strong>الإشعارات</strong><span>${rows.length}</span></div>` +
      (rows.length ? rows.slice(0,50).map(a => `<a class="alert-row" href="${a.href}"><b>${esc(a.title)}</b><small>${esc(a.body)}</small></a>`).join("") : `<div class="alert-empty">لا توجد إشعارات حالياً</div>`);
    qsa("[data-alert-count]").forEach(el => el.textContent = rows.length);
    return panel;
  }

  function toggleAlerts(){
    const panel = renderAlertsPanel();
    panel.classList.toggle("open");
  }

  function sendStudentMessage(studentId){
    const s = Store.student(studentId);
    if(!s) return toast("لم يتم العثور على الطالب","error");
    let phone = String(s.phone || "").replace(/\\D/g,"");
    if(phone.startsWith("0")) phone = "970" + phone.slice(1);
    if(!phone) return toast("لا يوجد رقم جوال لهذا الطالب","error");
    const text = encodeURIComponent(`مرحباً ${s.fullName}، معك مدرسة تعليم القيادة بخصوص ملفك رقم ${s.fileNo}.`);
    window.open(`https://wa.me/${phone}?text=${text}`, "_blank");
    Store.audit("إرسال رسالة واتساب","students",studentId,s.fullName);
  }

  function requestTransfer(studentId){
    const s = Store.student(studentId);
    if(!s) return toast("لم يتم العثور على الطالب","error");
    if(confirm("سيتم نقل الطالب إلى قائمة طلبات الانتقال وفتح نموذج الطباعة. هل تريد المتابعة؟")){
      Store.setStudentStatus(studentId, "transfer_requested", "طلب انتقال إلى مدرسة أخرى");
      toast("تم نقل الطالب إلى قائمة طلبات الانتقال");
      if(window.renderPage) window.renderPage();
      printTransferRequest(studentId);
    }
  }

  function toast(message, type="success"){
    let stack = qs("#toastStack");
    if(!stack){
      stack = document.createElement("div");
      stack.id = "toastStack";
      stack.className = "toast-stack";
      document.body.appendChild(stack);
    }
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.innerHTML = `<strong>${type==="error"?"تنبيه":"تم"}</strong><div>${esc(message)}</div>`;
    stack.appendChild(el);
    setTimeout(()=>{ el.style.opacity="0"; el.style.transform="translateY(-8px)"; }, 2600);
    setTimeout(()=>el.remove(), 3100);
  }
  function printWindow(title, body){
    const settings = Store.settings();
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(title)}</title>
      <style>
        body{font-family:Tahoma,Arial,sans-serif;color:#111;direction:rtl;margin:26px}
        .head{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #00876c;padding-bottom:14px;margin-bottom:18px}
        .logo{width:64px;height:64px;border:1px solid #00876c;border-radius:16px;display:grid;place-items:center;font-weight:900;color:#00876c}
        h1,h2,h3{margin:0 0 8px}
        table{width:100%;border-collapse:collapse;margin-top:10px}
        th,td{border:1px solid #bbb;padding:9px;text-align:right}
        th{background:#eefaf6}
        .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .box{border:1px solid #bbb;border-radius:10px;padding:10px;margin:8px 0}
        .sign{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:42px}
        .line{border-top:1px solid #000;padding-top:8px;text-align:center}
        .muted{color:#555}
        @media print{button{display:none}}
      </style></head><body>
      <div class="head"><div><h2>${esc(settings.schoolName)}</h2><div class="muted">${esc(settings.address)} - ${esc(settings.phone)}</div></div><div class="logo">${esc(settings.logoText||"ق")}</div></div>
      ${body}
      <div style="margin-top:26px;border-top:1px dashed #999;padding-top:10px;color:#666;font-size:12px">${esc(settings.printFooter||"")}</div>
      <script>window.print();</script>
      </body></html>`;
    const w = window.open("", "_blank");
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
  function printApplication(studentId){
    const s = Store.student(studentId);
    if(!s) return toast("لم يتم العثور على الطالب","error");
    window.open("request-print.html?id=" + encodeURIComponent(studentId) + "&print=1", "_blank");
    Store.audit("فتح نموذج طلب الرخصة للطباعة","students",studentId,s.fullName);
  }
  function printTransferRequest(studentId){
    const s = Store.student(studentId);
    if(!s) return toast("لم يتم العثور على الطالب","error");
    const body = `
      <h1>طلب انتقال إلى مدرسة أخرى</h1>
      <p>يرجى اعتماد طلب انتقال الطالب الموضحة بياناته أدناه إلى مدرسة أخرى حسب الإجراءات المعتمدة.</p>
      <table><tbody>
        <tr><th>اسم الطالب</th><td>${esc(s.fullName)}</td><th>رقم الهوية</th><td>${esc(s.nationalId)}</td></tr>
        <tr><th>رقم الملف</th><td>${esc(s.fileNo)}</td><th>نوع الرخصة</th><td>${esc(s.licenseType)}</td></tr>
        <tr><th>الحالة الحالية</th><td>${esc(statusInfo(s.status).label)}</td><th>الجوال</th><td>${esc(s.phone)}</td></tr>
      </tbody></table>
      <div class="box"><strong>سبب الطلب:</strong><br><br>............................................................................................</div>
      <div class="sign"><div class="line">توقيع الطالب</div><div class="line">توقيع الإدارة</div></div>`;
    printWindow("طلب انتقال - " + s.fullName, body);
    Store.audit("طباعة طلب انتقال","students",studentId,s.fullName);
  }
  function printReceipt(rowId){
    const row = Store.financial().find(r => r.id === rowId);
    if(!row) return toast("لم يتم العثور على الوصل","error");
    const s = Store.student(row.studentId) || {};
    const body = `
      <h1>وصل حركة مالية</h1>
      <table><tbody>
        <tr><th>رقم الوصل</th><td>${esc(row.receiptNo)}</td><th>التاريخ</th><td>${esc(date(row.date))}</td></tr>
        <tr><th>الطالب</th><td>${esc(s.fullName||"-")}</td><th>رقم الملف</th><td>${esc(s.fileNo||"-")}</td></tr>
        <tr><th>نوع الحركة</th><td>${esc(row.type)}</td><th>طريقة الدفع</th><td>${esc(row.paymentMethod)}</td></tr>
        <tr><th>المبلغ</th><td colspan="3"><strong>${esc(money(row.amount))}</strong></td></tr>
        <tr><th>ملاحظات</th><td colspan="3">${esc(row.notes||"")}</td></tr>
      </tbody></table>
      <div class="sign"><div class="line">المستلم</div><div class="line">الختم</div></div>`;
    printWindow("وصل - " + row.receiptNo, body);
    Store.audit("طباعة وصل مالي","financialTransactions",row.id,row.receiptNo);
  }
  function setStudentStatus(studentId,status){
    const info = statusInfo(status);
    if(!confirm("تأكيد تغيير حالة الطالب إلى: " + info.label + "؟")) return;
    Store.setStudentStatus(studentId,status,info.label);
    toast("تم تحديث حالة الطالب");
    if(window.renderPage) window.renderPage();
  }
  function initLayout(){
    Store.seed();
    const settings = Store.settings();
    qsa("[data-school-name]").forEach(el=>el.textContent = settings.schoolName);
    qsa("[data-logo-text]").forEach(el=>el.textContent = settings.logoText || "ق");
    const path = location.pathname.split("/").pop() || "index.html";
    qsa(".nav a,.mobile-bottom a").forEach(a=>{
      const href = a.getAttribute("href");
      if(href === path) a.classList.add("active");
      if(path === "" && href === "index.html") a.classList.add("active");
    });
    const menu = qs("#menuToggle"), sidebar = qs("#sidebar"), backdrop = qs("#drawerBackdrop"), sidebarClose = qs("#sidebarClose");
    if(menu && sidebar && backdrop){
      const closeDrawer = ()=>{
        sidebar.classList.remove("open");
        backdrop.classList.remove("show");
        document.body.classList.remove("mobile-menu-open");
      };
      const toggle = ()=>{
        const willOpen = !sidebar.classList.contains("open");
        sidebar.classList.toggle("open", willOpen);
        backdrop.classList.toggle("show", willOpen);
        document.body.classList.toggle("mobile-menu-open", willOpen);
      };
      menu.addEventListener("click", toggle);
      backdrop.addEventListener("click", closeDrawer);
      if(sidebarClose) sidebarClose.addEventListener("click", closeDrawer);
      qsa(".nav a").forEach(link => link.addEventListener("click", closeDrawer));
    }
    const search = qs("#quickSearch");
    if(search){
      search.addEventListener("keydown", e=>{
        if(e.key === "Enter" && search.value.trim()){
          location.href = "students.html?q=" + encodeURIComponent(search.value.trim());
        }
      });
    }
    const alerts = Store.students().filter(s => s.status === "theory" || Store.financeSummary(s.id).remaining > 0).length;
    qsa("[data-alert-count]").forEach(el => el.textContent = alerts);
    const alertBtn = qs("#alertBtn");
    if(alertBtn) alertBtn.addEventListener("click", (e)=>{ e.stopPropagation(); toggleAlerts(); });
    renderAlertsPanel();
    setTimeout(()=>{ applyTableLabels(); enhanceSelects(); }, 60);
    const main = qs(".content");
    if(main && "MutationObserver" in window){
      const observer = new MutationObserver(() => applyTableLabels());
      observer.observe(main, {childList:true, subtree:true});
    }
  }
  document.addEventListener("DOMContentLoaded", initLayout);
  window.App = {qs,qsa,esc,money,date,datetime,params,statusInfo,statusBadge,studentName,fillSelect,toast,printWindow,printApplication,printTransferRequest,printReceipt,setStudentStatus,icon,applyTableLabels,enhanceSelect,enhanceSelects,toggleAlerts,sendStudentMessage,requestTransfer};
})();
