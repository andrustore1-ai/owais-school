
(function(){
  const VERSION = "1.0.0";
  const STATUS = [
    {value:"new", label:"مسجل جديد", cls:"status-new"},
    {value:"incoming", label:"قادم من مدرسة", cls:"status-incoming"},
    {value:"theory", label:"نظري", cls:"status-theory"},
    {value:"theory_done", label:"أنهى النظري", cls:"status-theory_done"},
    {value:"practical", label:"عملي", cls:"status-practical"},
    {value:"completed", label:"مكتمل", cls:"status-completed"},
    {value:"license_received", label:"استلم الرخصة", cls:"status-license_received"},
    {value:"disabled", label:"معطل", cls:"status-disabled"}
  ];
  const EDUCATION_TYPES = ["شفوي","تحريري"];
  const LICENSE_TYPES = ["مالكي","تجاري","أوتوماتيك"];
  const PAYMENT_METHODS = ["نقداً","حوالة على حساب","شيك"];
  const FINANCIAL_TYPES = ["استحقاق مالي","دفعة مالية للمدرسة","وصل حكومة / دفعة حكومة","خصم مالي","استرداد / إرجاع مبلغ"];
  const EXPENSE_TYPES = ["محروقات","كهرباء","رواتب","رسوم جمعية اصحاب المدارس","ايجار","صيانة مركبة","قرطاسية","اخرى"];
  const LESSON_STATUS = ["مجدول","تم","ملغي","لم يحضر"];
  const THEORY_RESULTS = ["لم يختبر","راسب","ناجح"];

  const DEFAULT_SETTINGS = {
    schoolName:"مدرسة الأفق لتعليم القيادة",
    city:"رام الله",
    district:"الوسط",
    address:"شارع المدارس - بجانب المجمع",
    managerName:"المدير المهني",
    managerNo:"000000",
    phone:"02-0000000",
    mobile:"0590000000",
    currency:"₪",
    logoText:"ق",
    printFooter:"هذا النموذج صادر إلكترونياً من نظام إدارة مدرسة تعليم قيادة."
  };

  const DB = {
    settings: "ds_settings_v1",
    students: "ds_students_v1",
    financial: "ds_financial_v1",
    expenses: "ds_expenses_v1",
    theory: "ds_theory_v1",
    lessons: "ds_lessons_v1",
    audit: "ds_audit_v1"
  };

  function read(key, fallback){
    try{
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    }catch(e){ return fallback; }
  }
  function write(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
  function id(prefix="ID"){
    if(window.crypto && crypto.randomUUID) return prefix + "-" + crypto.randomUUID().slice(0,8);
    return prefix + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  }
  function today(){ return new Date().toISOString().slice(0,10); }
  function nowISO(){ return new Date().toISOString(); }
  function pad(n){ return String(n).padStart(4,"0"); }
  function year(){ return new Date().getFullYear(); }
  function nextFileNo(){
    const students = Store.students();
    const countThisYear = students.filter(s => String(s.fileNo||"").includes(String(year()))).length + 1;
    return year() + "-" + pad(countThisYear);
  }
  function nextReceipt(prefix){
    const rows = Store.financial();
    const n = rows.filter(r => String(r.receiptNo||"").startsWith(prefix)).length + 1;
    return prefix + "-" + year() + "-" + pad(n);
  }
  function nextExpenseNo(){
    const rows = Store.expenses();
    return "EXP-" + year() + "-" + pad(rows.length + 1);
  }
  function amount(n){ return Number(String(n||0).replace(/[^\d.-]/g,"")) || 0; }

  const Store = {
    constants:{VERSION, STATUS, EDUCATION_TYPES, LICENSE_TYPES, PAYMENT_METHODS, FINANCIAL_TYPES, EXPENSE_TYPES, LESSON_STATUS, THEORY_RESULTS},
    seed(){
      if(!localStorage.getItem(DB.settings)) write(DB.settings, DEFAULT_SETTINGS);
      if(!localStorage.getItem(DB.students)){
        const students = [
          {id:"S-1001",fileNo:"2026-0001",fullName:"أحمد محمود علي سالم",nationalId:"401234567",phone:"0591112233",birthDate:"2003-05-12",gender:"ذكر",city:"نابلس",district:"رفيديا",educationType:"تحريري",licenseType:"مالكي",agreedLessons:15,agreedAmount:2500,status:"practical",registrationDate:today(),sourceSchool:"",notes:"طالب ملتزم، انتقل للمرحلة العملية."},
          {id:"S-1002",fileNo:"2026-0002",fullName:"سارة خالد محمد ناصر",nationalId:"402345678",phone:"0592223344",birthDate:"2001-09-03",gender:"أنثى",city:"رام الله",district:"الطيرة",educationType:"شفوي",licenseType:"أوتوماتيك",agreedLessons:20,agreedAmount:3000,status:"theory",registrationDate:today(),sourceSchool:"",notes:"بانتظار الاختبار النظري."},
          {id:"S-1003",fileNo:"2026-0003",fullName:"محمد عادل حسن قاسم",nationalId:"403456789",phone:"0593334455",birthDate:"1999-01-21",gender:"ذكر",city:"الخليل",district:"عين سارة",educationType:"تحريري",licenseType:"تجاري",agreedLessons:18,agreedAmount:3600,status:"incoming",registrationDate:today(),sourceSchool:"مدرسة النور",notes:"قادم من مدرسة أخرى."}
        ];
        write(DB.students, students);
      }
      if(!localStorage.getItem(DB.financial)){
        write(DB.financial, [
          {id:"F-1",studentId:"S-1001",type:"استحقاق مالي",amount:2500,paymentMethod:"نقداً",date:today(),receiptNo:"DUE-2026-0001",notes:"قيمة الدورة",createdBy:"admin",createdAt:nowISO()},
          {id:"F-2",studentId:"S-1001",type:"دفعة مالية للمدرسة",amount:1000,paymentMethod:"نقداً",date:today(),receiptNo:"SCH-2026-0001",notes:"دفعة أولى",createdBy:"admin",createdAt:nowISO()},
          {id:"F-3",studentId:"S-1002",type:"استحقاق مالي",amount:3000,paymentMethod:"حوالة على حساب",date:today(),receiptNo:"DUE-2026-0002",notes:"قيمة الدورة",createdBy:"admin",createdAt:nowISO()},
          {id:"F-4",studentId:"S-1003",type:"وصل حكومة / دفعة حكومة",amount:350,paymentMethod:"شيك",date:today(),receiptNo:"GOV-2026-0001",notes:"رسوم حكومية منفصلة",createdBy:"admin",createdAt:nowISO()}
        ]);
      }
      if(!localStorage.getItem(DB.expenses)){
        write(DB.expenses, [
          {id:"E-1",expenseNo:"EXP-2026-0001",type:"محروقات",amount:180,paymentMethod:"نقداً",date:today(),day:"الأحد",recipient:"محطة الوقود",notes:"تعبئة مركبة التدريب",createdAt:nowISO()},
          {id:"E-2",expenseNo:"EXP-2026-0002",type:"كهرباء",amount:240,paymentMethod:"حوالة على حساب",date:today(),day:"الأحد",recipient:"شركة الكهرباء",notes:"فاتورة شهرية",createdAt:nowISO()}
        ]);
      }
      if(!localStorage.getItem(DB.theory)) write(DB.theory, []);
      if(!localStorage.getItem(DB.lessons)){
        write(DB.lessons, [
          {id:"L-1",studentId:"S-1001",date:today(),time:"10:00",trainer:"المدرب سامر",vehicle:"مركبة 12-345",duration:45,status:"تم",notes:"تحكم جيد بالمقود",createdAt:nowISO()}
        ]);
      }
      if(!localStorage.getItem(DB.audit)) write(DB.audit, []);
    },
    settings(){ return read(DB.settings, DEFAULT_SETTINGS); },
    saveSettings(obj){ write(DB.settings, {...this.settings(), ...obj}); this.audit("تعديل إعدادات المدرسة","schoolSettings","settings"); },
    students(){ return read(DB.students, []); },
    saveStudents(rows){ write(DB.students, rows); },
    student(studentId){ return this.students().find(s => s.id === studentId); },
    upsertStudent(student){
      const rows = this.students();
      const exists = rows.findIndex(s => s.id === student.id);
      const isNew = exists < 0;
      if(isNew){
        student.id = student.id || id("S");
        student.fileNo = student.fileNo || nextFileNo();
        student.registrationDate = student.registrationDate || today();
        rows.unshift(student);
      }else{
        rows[exists] = {...rows[exists], ...student, updatedAt:nowISO()};
      }
      this.saveStudents(rows);
      this.audit(isNew ? "إضافة طالب" : "تعديل طالب","students",student.id, student.fullName);
      if(isNew && amount(student.agreedAmount)>0){
        this.addFinancial({
          studentId:student.id,
          type:"استحقاق مالي",
          amount:amount(student.agreedAmount),
          paymentMethod:"نقداً",
          date:today(),
          receiptNo:nextReceipt("DUE"),
          notes:"استحقاق تلقائي بقيمة المبلغ المتفق عليه"
        });
      }
      return student;
    },
    setStudentStatus(studentId,status,note){
      const rows = this.students();
      const i = rows.findIndex(s => s.id === studentId);
      if(i>=0){
        rows[i].status = status;
        rows[i].updatedAt = nowISO();
        if(status === "license_received") rows[i].licenseReceivedAt = today();
        this.saveStudents(rows);
        this.audit("تغيير حالة طالب","students",studentId,note || status);
      }
    },
    financial(){ return read(DB.financial, []); },
    saveFinancial(rows){ write(DB.financial, rows); },
    addFinancial(row){
      row.id = row.id || id("F");
      row.amount = amount(row.amount);
      row.date = row.date || today();
      row.paymentMethod = row.paymentMethod || PAYMENT_METHODS[0];
      if(!row.receiptNo){
        const prefix = row.type === "وصل حكومة / دفعة حكومة" ? "GOV" : row.type === "استحقاق مالي" ? "DUE" : "SCH";
        row.receiptNo = nextReceipt(prefix);
      }
      row.createdAt = row.createdAt || nowISO();
      row.createdBy = row.createdBy || "المستخدم الحالي";
      const rows = this.financial();
      rows.unshift(row);
      this.saveFinancial(rows);
      this.audit("إضافة حركة مالية","financialTransactions",row.id,row.type + " - " + row.amount);
      return row;
    },
    financialByStudent(studentId){ return this.financial().filter(f => f.studentId === studentId); },
    financeSummary(studentId){
      const rows = this.financialByStudent(studentId);
      const sum = t => rows.filter(r => r.type === t).reduce((a,r)=>a+amount(r.amount),0);
      const due = sum("استحقاق مالي");
      const paid = sum("دفعة مالية للمدرسة");
      const gov = sum("وصل حكومة / دفعة حكومة");
      const discount = sum("خصم مالي");
      const refund = sum("استرداد / إرجاع مبلغ");
      return {due, paid, gov, discount, refund, remaining: due - paid - discount + refund, last: rows[0]};
    },
    expenses(){ return read(DB.expenses, []); },
    saveExpenses(rows){ write(DB.expenses, rows); },
    addExpense(row){
      row.id = row.id || id("E");
      row.expenseNo = row.expenseNo || nextExpenseNo();
      row.amount = amount(row.amount);
      row.date = row.date || today();
      row.day = row.day || new Date(row.date).toLocaleDateString("ar", {weekday:"long"});
      row.createdAt = row.createdAt || nowISO();
      const rows = this.expenses();
      rows.unshift(row);
      this.saveExpenses(rows);
      this.audit("تسجيل صرف","expenses",row.id,row.type + " - " + row.amount);
      return row;
    },
    theory(){ return read(DB.theory, []); },
    saveTheory(rows){ write(DB.theory, rows); },
    addTheory(row){
      row.id = row.id || id("T");
      row.createdAt = nowISO();
      const rows = this.theory();
      rows.unshift(row);
      this.saveTheory(rows);
      if(row.result === "ناجح"){
        this.setStudentStatus(row.studentId, "practical", "نجاح النظري والانتقال للعملي");
      }else if(row.result === "راسب"){
        this.setStudentStatus(row.studentId, "theory", "رسوب في النظري");
      }else{
        this.setStudentStatus(row.studentId, "theory", "تسجيل موعد نظري");
      }
      this.audit("تسجيل نتيجة/موعد نظري","theoryRecords",row.id,row.result);
      return row;
    },
    lessons(){ return read(DB.lessons, []); },
    saveLessons(rows){ write(DB.lessons, rows); },
    addLesson(row){
      row.id = row.id || id("L");
      row.duration = amount(row.duration);
      row.createdAt = nowISO();
      const rows = this.lessons();
      rows.unshift(row);
      this.saveLessons(rows);
      this.audit("إضافة درس عملي","drivingLessons",row.id,row.status);
      return row;
    },
    lessonsByStudent(studentId){ return this.lessons().filter(l => l.studentId === studentId); },
    lessonCount(studentId){
      return this.lessonsByStudent(studentId).filter(l => l.status === "تم").length;
    },
    audit(action, entityType, entityId, details){
      const rows = read(DB.audit, []);
      rows.unshift({id:id("A"),action,entityType,entityId,details:details||"",user:"مدير النظام",createdAt:nowISO()});
      write(DB.audit, rows.slice(0,500));
    },
    auditRows(){ return read(DB.audit, []); },
    backup(){
      const out = {};
      Object.entries(DB).forEach(([name,key]) => out[name] = read(key, name==="settings"?{}:[]));
      out.exportedAt = nowISO();
      out.appVersion = VERSION;
      return out;
    },
    restore(obj){
      if(!obj || typeof obj !== "object") throw new Error("ملف النسخة غير صالح");
      if(obj.settings) write(DB.settings, obj.settings);
      if(obj.students) write(DB.students, obj.students);
      if(obj.financial) write(DB.financial, obj.financial);
      if(obj.expenses) write(DB.expenses, obj.expenses);
      if(obj.theory) write(DB.theory, obj.theory);
      if(obj.lessons) write(DB.lessons, obj.lessons);
      if(obj.audit) write(DB.audit, obj.audit);
      this.audit("استرداد نسخة احتياطية","backups","local","تم الاسترداد من ملف JSON");
    },
    resetDemo(){
      Object.values(DB).forEach(k => localStorage.removeItem(k));
      this.seed();
    },
    uniqueNationalId(nationalId, currentId){
      return !this.students().some(s => s.nationalId === nationalId && s.id !== currentId && s.status !== "disabled");
    }
  };

  window.Store = Store;
})();
