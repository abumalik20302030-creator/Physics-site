// إعدادات الموقع. يمكن تعديل النصوص هنا دون لمس بقية الملفات.
window.SITE = {
  brand: 'فيزياء مع أ. محمد',
  brandSub: 'المرحلة الثانوية',

  // رابط ورقة "عام" من جدول Google بعد نشرها بصيغة CSV
  // (ملف > مشاركة > النشر على الويب).
  publicSheet: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRRLGhK4VMEPfjOj7OsFz0SYkCXIgmo_0BdhniaYcKshdI5g-SP1CgR5HXvy2iBX34osa7jQWKLyqwb/pub?single=true&output=csv&gid=0',

  // روابط ورقتي الطلاب والمدير مشفّرة برموز الدخول (تُولَّد بالأداة tools/encrypt.mjs)
  protected: {"stu":{"salt":"Pw3GyzSlVqB70jHOUPKM5w==","iv":"JQlBPtvtR7EqWZAh","data":"+VOektF4lrjFfw1nj57L287JVemTJV8xILHAwDS5+BB2S3hBnUUDqz3rJF6Ps8kgda9DeKsJBYAghzdRhUK7iREEL7FG0Py03D5FcX2C3OaVFMnLtMoa7UxIIsgVA2Dl2oYOHhUgPW8A8cDCV/pkd5gAx7967iVoFBDuowZcMscnuHsUcEIRyYl3U+lI7YpIlYsEM48rqz6b2JPB1gxRI17puSwgj5MaMovoQV06goVEr+kD8lJEjpwRxzo8nzA="},"mgr":{"salt":"niQqHThcvqjkdHrakepKEA==","iv":"eupOfdizzBL/6d1U","data":"+y2FE1Ak/V9Y33sn5RCm3jAtXXG2bZotEETC3R/ZSRnNw35K4WPPDtxt9Bx9W9PPG2hgA8d/BylNYWlCo2QlRC3Vvi2c49/hHwusxJG+VjKwD5B8CP+4XQMvoWWztbkn+2iWZMsgljVL77ewUiHuBn0ffRlooD+yQ2I8Sgh6poA2Z499nWTLyyk/dZyL2cZGYSg25+ZjMQtOHeW6ndvw6Eo7IWMdYRJq/ZiwYR36B3LmarrG0lKU3VjP2qacgArWFddUxpv+egIBK4iCFc02rqj8yoa+wGLK7KkHyeZq6aAc5ao0jRazSfVfpi+1XBFDZ/u8/uwPRohC0Gya3qYdh6WzuDIXtSjKPruE/Yf8Mi2JJhSWZDHwRSo/A8Q/NiAn0XuuTUYiij8edU3mfen1PH7uDMggYv+JKsaa3Ao8HL/4qqZ1QizSdwrbYGkSRphjPwtTc/qcvjoA00OED8FSZBiLl5iyQLgSuxhRfw=="}},

  courses: ['فيزياء ١', 'فيزياء ٢', 'فيزياء ٣', 'فيزياء ٤'],

  // الأقسام الرئيسية: الاسم كما يُكتب في عمود "القسم" في الجدول، والرمز، ومن يراه
  sections: [
    {name: 'المقررات', icon: 'book-open', tier: 'pub', desc: 'فيزياء ١ إلى ٤ مرتبة بالفصل والدرس'},
    {name: 'المهارات الأساسية', icon: 'calculator', tier: 'pub', desc: 'مهارات رياضية تعين على فهم المادة'},
    {name: 'التحصيلي', icon: 'target', tier: 'pub', desc: 'استعداد لاختبار التحصيل الدراسي'},
    {name: 'الاختبارات', icon: 'clipboard-check', tier: 'stu', desc: 'اختبارات قصيرة إلكترونية'},
    {name: 'ملفات الطلاب', icon: 'folder-open', tier: 'stu', desc: 'أوراق عمل وواجبات وملفات المراجعة'},
    {name: 'ملف الإنجاز', icon: 'award', tier: 'mgr', desc: 'شواهد الأداء موزعة على معايير التقييم'},
    {name: 'عن المعلم', icon: 'user-round', tier: 'pub', desc: 'نبذة عن المعلم وطريقة التواصل'}
  ],

  // معايير تقييم الأداء الوظيفي وشواهدها المقترحة
  criteria: [
    ['أداء الواجبات الوظيفية', 'سجل الحضور، جدول المناوبة والانتظار، الالتزام بالخطة، مجتمعات التعلم المهنية'],
    ['التفاعل مع المجتمع المدني', 'مبادرات مجتمعية، شراكات مع جهات خارجية، فعاليات علمية'],
    ['التفاعل مع أولياء الأمور', 'سجل التواصل، تقارير مستوى الطلاب، محاضر الاجتماعات'],
    ['التنويع في استراتيجيات التدريس', 'تعلم تعاوني، استقصاء وتجريب، عصف ذهني، تعلم مقلوب'],
    ['تحسين نتائج المتعلمين', 'خطط علاجية وإثرائية، مقارنة النتائج قبل وبعد'],
    ['إعداد وتنفيذ خطة التعليم', 'توزيع المنهج، الخطة الأسبوعية، تحضير الدروس'],
    ['توظيف تقنيات ووسائل التعلم الأساسية', 'عروض، محاكاة تفاعلية، فيديوهات، منصة مدرستي'],
    ['تهيئة بيئة تعليمية', 'صور الفصل والمختبر، لوحات التحفيز، تجهيز أدوات التجارب'],
    ['الإدارة الصفية', 'قواعد الصف، سجل متابعة السلوك، خطة التعزيز'],
    ['تحليل نتائج المتعلمين وتشخيص مستوياتهم', 'الاختبار التشخيصي، تحليل النتائج، تصنيف المستويات'],
    ['تنويع أساليب التقويم', 'اختبارات قصيرة، ملفات أعمال، سلالم تقدير، تقويم ذاتي']
  ]
};
