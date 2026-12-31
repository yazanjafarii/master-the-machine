/* Arabic version: swaps interface text and main copy, switches the page to right-to-left.
   Detailed medical and thinker content stays in English for now (a notice says so). */
(function () {
  const AR = {
    // navigation and shared
    'Master the Machine': 'أتقِن الآلة', 'Trilogy': 'الثلاثية', 'Injury finder': 'كاشف الإصابات', 'Body systems': 'أجهزة الجسم', 'Motor control': 'التحكم الحركي', 'Tools': 'الأدوات', 'Learn': 'تعلّم', 'Plans': 'الخطط', 'About': 'من أنا', 'Contact': 'تواصل',
    'Open menu': 'فتح القائمة', 'Master the Machine home': 'الصفحة الرئيسية', 'Kinesiology': 'علم الحركة', 'Psychology': 'علم النفس', 'Philosophy': 'الفلسفة',
    'Kinesiology, psychology and philosophy for the body you live in.': 'علم الحركة وعلم النفس والفلسفة للجسد الذي تعيش فيه.', 'Educational content only. Not medical advice.': 'محتوى تعليمي فقط، وليس نصيحة طبية.',
    'Master the Machine, Yazan Jafari': 'أتقِن الآلة، يزن جعفري', 'Videos': 'الفيديوهات', 'Courses': 'الدورات', 'Research explained': 'الأبحاث ببساطة', 'Free 2-week plan': 'خطة مجانية لأسبوعين', 'Book a free call': 'احجز مكالمة مجانية',
    'Calculators': 'الحاسبات', 'Mobility self-test': 'اختبار المرونة الذاتي', 'Muscle map': 'خريطة العضلات', 'Instagram @yazanjaafari': 'إنستغرام @yazanjaafari', 'Connect': 'تواصل', 'Rehab plans': 'خطط التأهيل', 'Mentorship': 'الإرشاد', 'Condition library': 'مكتبة الحالات', 'Close': 'إغلاق',
    // hero
    'Master the': 'أتقِن', 'machine.': 'الآلة.', 'Your body is the machine. Learn how it moves, why it hurts and how to fix it, and understand the mind that runs it.': 'جسدك هو الآلة. تعلّم كيف يتحرك، ولماذا يتألم وكيف تصلحه، وافهم العقل الذي يقوده.',
    'Start the injury finder': 'ابدأ أداة تحديد الإصابة', 'Explore the three spaces': 'استكشف المساحات الثلاث', 'Kinesiology, psychology and philosophy with Yazan Jafari. Follow along on Instagram:': 'علم الحركة وعلم النفس والفلسفة مع يزن جعفري. تابعني على إنستغرام:',
    'Fig. 1, the machine': 'الشكل ١، الآلة', 'Drag to turn it. Open the body systems below to look inside.': 'اسحب لتدويره. افتح أجهزة الجسم في الأسفل لترى ما في الداخل.', 'Rotating 3D human body': 'جسم بشري ثلاثي الأبعاد يدور',
    "Today's idea": 'فكرة اليوم', 'Watch the video': 'شاهد الفيديو',
    'Three spaces,': 'ثلاث مساحات،', 'one machine.': 'آلة واحدة.', 'The body, the brain that drives it and the reasons you move at all. Each space holds the lessons, courses and ideas behind the videos.': 'الجسد، والدماغ الذي يقوده، والأسباب التي تجعلك تتحرك أصلاً. كل مساحة تضم الدروس والدورات والأفكار التي وراء الفيديوهات.',
    // trilogy
    'The trilogy.': 'الثلاثية.', "Kinesiology, psychology and philosophy look like three subjects. They're one story. Turn the map, tap any thinker or idea, and see how Ibn Sina, Marcus Aurelius, Jung, Camus and more than sixty others tie the body, the mind and the big questions together, with you at the centre.": 'يبدو علم الحركة وعلم النفس والفلسفة ثلاثة مواضيع، لكنها قصة واحدة. أدِر الخريطة، واضغط على أي مفكر أو فكرة، وشاهد كيف يربط ابن سينا وماركوس أوريليوس ويونغ وكامو وأكثر من ستين غيرهم بين الجسد والعقل والأسئلة الكبرى، وأنت في المركز.',
    'Highlight a field': 'أبرز مجالاً', 'All three': 'الثلاثة', 'Find a thinker or idea': 'ابحث عن مفكر أو فكرة', 'Show all names': 'أظهر كل الأسماء', 'Reset view': 'إعادة العرض', 'Zoom in': 'تكبير', 'Zoom out': 'تصغير',
    'Drag to turn. Tap any point.': 'اسحب للتدوير. اضغط على أي نقطة.', 'Swipe sideways to turn. Tap any point.': 'اسحب جانباً للتدوير. اضغط على أي نقطة.', 'Everyone in the map': 'كل من في الخريطة',
    'How to use it': 'طريقة الاستخدام', 'Three fields, one machine.': 'ثلاثة مجالات، آلة واحدة.', 'Every point is a thinker, every ring is an idea, and every line is a real connection. Tap anything to see how it ties the body, the mind and the big questions together, or follow a thread below.': 'كل نقطة مفكر، وكل حلقة فكرة، وكل خط صلة حقيقية. اضغط على أي شيء لترى كيف يربط الجسد والعقل والأسئلة الكبرى، أو اتبع مساراً في الأسفل.',
    'Thinker': 'مفكر', 'Idea that bridges fields': 'فكرة تربط المجالات', 'You, at the centre': 'أنت في المركز', 'Follow a thread': 'اتبع مساراً', 'Big idea': 'الفكرة الكبرى', 'How they connect the three': 'كيف يربط بين الثلاثة', 'Ideas': 'الأفكار', 'Connected thinkers': 'مفكرون مرتبطون', 'Back to the map': 'العودة إلى الخريطة',
    'In the body': 'في الجسد', 'In the mind': 'في العقل', 'In philosophy': 'في الفلسفة', 'Thinkers on this idea': 'مفكرون تناولوا هذه الفكرة', 'Back': 'رجوع', 'Next': 'التالي', 'Play': 'تشغيل', 'Pause': 'إيقاف', 'End thread': 'إنهاء المسار',
    'Ancient world': 'العالم القديم', 'Islamic Golden Age & medieval': 'العصر الذهبي الإسلامي والعصور الوسطى', 'Renaissance to 1900': 'من النهضة حتى ١٩٠٠', '20th century': 'القرن العشرون', 'Modern & today': 'العصر الحديث واليوم',
    'You, the machine': 'أنت، الآلة', 'You, the machine.': 'أنت، الآلة.', 'Work on yours': 'اعمل على آلتك',
    // finder
    'Start with': 'ابدأ', 'your body.': 'بجسدك.', "Describe what's going on and tap every area that hurts. You'll get the conditions that fit best: what it is, why it happens, how it's fixed, exercises that help, how serious it is, when surgery comes in, and the research behind it.": 'صِف ما يحدث واضغط على كل منطقة تؤلمك. ستحصل على الحالات الأقرب: ما هي، ولماذا تحدث، وكيف تُعالج، والتمارين المفيدة، ومدى خطورتها، ومتى تُطرح الجراحة، والأبحاث التي تدعمها.',
    'Tap every area that hurts. Drag to turn.': 'اضغط على كل منطقة تؤلمك. اسحب للتدوير.', 'Tap one or more areas': 'اضغط على منطقة أو أكثر', 'Body region': 'منطقة الجسم', "What's going on?": 'ماذا يحدث؟',
    'Example: When I wake up the back of my heel feels tight and stiff, and it eases once I walk around.': 'مثال: عندما أستيقظ أشعر بشدّ وتيبّس في مؤخرة كعبي، ويخف بعد أن أمشي قليلاً.', 'Details': 'تفاصيل', 'Find matches': 'ابحث عن الحالات', 'Start over': 'ابدأ من جديد',
    "This is education, not a diagnosis. Matches are based on what you describe. A physiotherapist, kinesiologist or doctor needs to assess you in person to confirm what's going on.": 'هذا تثقيف وليس تشخيصاً. النتائج مبنية على ما تصفه، ويجب أن يقيّمك أخصائي علاج طبيعي أو أخصائي حركة أو طبيب شخصياً لتأكيد ما يحدث.',
    'Neck & head': 'الرقبة والرأس', 'Shoulder': 'الكتف', 'Elbow': 'المرفق', 'Wrist & hand': 'الرسغ واليد', 'Chest & abdomen': 'الصدر والبطن', 'Upper back & ribs': 'أعلى الظهر والأضلاع', 'Lower back': 'أسفل الظهر', 'Hip, pelvis & thigh': 'الورك والحوض والفخذ', 'Knee': 'الركبة', 'Lower leg': 'أسفل الساق', 'Foot & ankle': 'القدم والكاحل', 'Whole body & pain': 'الجسم كله والألم', 'Clear': 'مسح',
    'Started suddenly': 'بدأ فجأة', 'Came on gradually': 'جاء تدريجياً', 'Swelling': 'تورّم', 'Numbness or tingling': 'خدر أو تنميل', 'Gives way or feels loose': 'ينثني أو أشعر بارتخاء', 'Clicking or locking': 'طقطقة أو انغلاق', 'Wakes me at night': 'يوقظني ليلاً', 'Worse in the morning': 'أسوأ في الصباح', 'Under 18': 'أقل من ١٨',
    'Every condition in the finder, grouped by body region.': 'كل حالة في الكاشف، مرتبة حسب منطقة الجسم.', 'Search a condition, e.g. ACL, sciatica': 'ابحث عن حالة، مثل الرباط الصليبي أو عرق النسا',
    'What it is': 'ما هي', 'Why it happens': 'لماذا تحدث', 'Signs': 'العلامات', 'How serious': 'مدى الخطورة', 'Recovery': 'التعافي', "How it's fixed": 'كيف تُعالج', 'Exercises that could help': 'تمارين قد تساعد', 'Surgery?': 'هل تحتاج جراحة؟', 'Red flags: see a doctor': 'علامات تحذيرية: راجع طبيباً', 'Research': 'الأبحاث',
    'Want a rehab plan built for you?': 'تريد خطة تأهيل مصممة لك؟', 'Connect with us for better rehab': 'تواصل معنا لتأهيل أفضل',
    'Field notes': 'ملاحظات', 'on the machine.': 'عن الآلة.', 'Twenty-four short truths about the body and brain, in four parts.': 'أربع وعشرون حقيقة قصيرة عن الجسد والدماغ، في أربعة أجزاء.',
    // systems
    'Look inside': 'انظر إلى', 'the machine.': 'داخل الآلة.', 'All twelve body systems and seven regions from the anatomy atlas, mapped onto the 3D body. Pick a system, then tap any part to see what it does and why it matters for how you move, think and recover.': 'أجهزة الجسم الاثنا عشر ومناطقه السبع من أطلس التشريح على الجسم ثلاثي الأبعاد. اختر جهازاً، ثم اضغط على أي جزء لترى ما يفعله ولماذا يهمّ حركتك وتفكيرك وتعافيك.',
    'By system': 'حسب الجهاز', 'By region': 'حسب المنطقة', 'Drag to turn. Scroll to zoom. Tap a structure.': 'اسحب للتدوير. مرّر للتكبير. اضغط على أي بنية.', 'Drag sideways to turn. Tap a structure.': 'اسحب جانباً للتدوير. اضغط على أي بنية.', 'Full body': 'الجسم كاملاً', 'Body system': 'جهاز الجسم', 'What it does': 'ماذا يفعل', 'Why it matters for you': 'لماذا يهمّك', 'Read the full page': 'اقرأ الصفحة كاملة',
    // mentorship / pricing / contact
    'Work with me,': 'اعمل معي،', 'one on one.': 'وجهاً لوجه.', 'Personal mentorship for your body and mind, and business mentorship for health and wellness founders who want to grow.': 'إرشاد شخصي لجسدك وعقلك، وإرشاد تجاري لمؤسسي مشاريع الصحة واللياقة الذين يريدون النمو.',
    'Personal mentorship': 'الإرشاد الشخصي', 'Business mentorship': 'الإرشاد التجاري', 'per month': 'شهرياً', 'per year': 'سنوياً', 'Apply now': 'قدّم الآن', 'Learning plans.': 'خطط التعلّم.', 'Get started': 'ابدأ', 'Start learning': 'ابدأ التعلّم', 'Go elite': 'انضم للنخبة', 'Free': 'مجاني',
    "Let's talk.": 'لنتحدث.', 'Questions about the courses or mentorship, or want to collaborate? The fastest way to reach me is a DM on Instagram.': 'أسئلة عن الدورات أو الإرشاد، أو تريد التعاون؟ أسرع طريقة للوصول إليّ رسالة على إنستغرام.', 'Message me on Instagram': 'راسلني على إنستغرام',
    'Full name': 'الاسم الكامل', 'Email address': 'البريد الإلكتروني', 'Topic': 'الموضوع', 'Message': 'الرسالة', 'Copy message and open Instagram': 'انسخ الرسالة وافتح إنستغرام', 'Sessions': 'الجلسات', 'Online worldwide, in person by arrangement': 'عبر الإنترنت حول العالم، وحضورياً بالترتيب المسبق',
    // plans page
    "Rehab that's built": 'تأهيل مبني', 'around': 'حولك', 'you.': 'أنت.', 'Rehab plans.': 'خطط التأهيل.', 'Monthly coaching for one injury or problem area. Cancel any time. Prices in US dollars.': 'تدريب شهري لإصابة أو منطقة مشكلة واحدة. يمكنك الإلغاء في أي وقت. الأسعار بالدولار الأمريكي.',
    'Self-guided': 'ذاتي', 'Always free': 'مجاني دائماً', 'Guided rehab': 'تأهيل موجّه', 'Rehab and performance': 'التأهيل والأداء', 'Most popular': 'الأكثر طلباً', 'Start here': 'ابدأ هنا', 'Faster progress': 'تقدّم أسرع',
    'Start guided rehab': 'ابدأ التأهيل الموجّه', 'Choose this plan': 'اختر هذه الخطة', 'Open the injury finder': 'افتح كاشف الإصابات', 'How it works': 'كيف تعمل', 'Start your plan.': 'ابدأ خطتك.', 'Continue to checkout': 'المتابعة إلى الدفع', 'Questions.': 'أسئلة.', 'Plan': 'الخطة',
    'Tell us what\'s going on': 'أخبرنا بما يحدث', 'Assessment call': 'مكالمة تقييم', 'Your program': 'برنامجك', 'Check in and progress': 'المتابعة والتقدم',
    // tools
    'Tools for the': 'أدوات', '1-rep max': 'أقصى تكرار واحد', 'Heart-rate zones': 'نطاقات نبض القلب', 'Daily calories': 'السعرات اليومية', 'Protein': 'البروتين', 'Return to running': 'العودة إلى الجري',
    'Calculators.': 'الحاسبات.', 'Estimates based on published formulas. Each one tells you which formula it uses.': 'تقديرات مبنية على معادلات منشورة، وكل حاسبة تذكر المعادلة التي تستخدمها.',
    'Weight lifted': 'الوزن المرفوع', 'Reps done': 'عدد التكرارات', 'Unit': 'الوحدة', 'Age': 'العمر', 'Resting heart rate (optional)': 'نبض الراحة (اختياري)', 'Sex': 'الجنس', 'Male': 'ذكر', 'Female': 'أنثى', 'Height (cm)': 'الطول (سم)', 'Weight (kg)': 'الوزن (كغ)', 'Activity': 'النشاط', 'Goal': 'الهدف',
    'Mostly sitting': 'جلوس معظم الوقت', 'Light exercise 1–3 days': 'تمرين خفيف ١–٣ أيام', 'Moderate 3–5 days': 'متوسط ٣–٥ أيام', 'Hard 6–7 days': 'شاق ٦–٧ أيام', 'Athlete, twice a day': 'رياضي، مرتين يومياً', 'General health': 'صحة عامة', 'Training regularly': 'تمرين منتظم', 'Losing fat, keeping muscle': 'خسارة الدهون مع الحفاظ على العضلات', 'Recovering from injury': 'التعافي من إصابة',
    'Mobility self-test.': 'اختبار المرونة الذاتي.', "Eight quick tests at home. Be honest, stop if anything hurts, and you'll get a score and exercises for the areas holding you back.": 'ثمانية اختبارات سريعة في المنزل. كن صادقاً وتوقف إذا آلمك شيء، وستحصل على نتيجة وتمارين للمناطق التي تعيقك.',
    'I passed': 'نجحت', 'Only one side / almost': 'جانب واحد فقط / تقريباً', "I couldn't": 'لم أستطع', 'It hurt': 'آلمني', 'Your result': 'نتيجتك', 'Areas to work on': 'مناطق تحتاج عملاً', 'Your exercises': 'تمارينك', 'Retake the test': 'أعد الاختبار', 'Get coached': 'احصل على تدريب',
    'Muscle map.': 'خريطة العضلات.', 'Tap a muscle to see what it does, how to train it, and the injuries that hit it most.': 'اضغط على عضلة لترى ما تفعله، وكيف تدرّبها، والإصابات الأكثر شيوعاً فيها.', 'Front of body': 'أمام الجسم', 'Back of body': 'خلف الجسم', 'Muscle': 'العضلة', 'You use it for': 'تستخدمها في', 'Train it': 'درّبها', 'Common injuries': 'إصابات شائعة',
    'Calculators coaches actually use, a ten-minute mobility test with your own exercise plan, and a map of the muscles you can tap.': 'حاسبات يستخدمها المدربون فعلاً، واختبار مرونة في عشر دقائق مع خطة تمارين خاصة بك، وخريطة عضلات تفاعلية.', 'Free 2-week rehab plan': 'خطة تأهيل مجانية لأسبوعين',
    // learn
    'Learn the': 'تعلّم', 'Short videos, free courses and research explained in plain language, across the body, the mind and the big questions.': 'فيديوهات قصيرة ودورات مجانية وأبحاث مشروحة بلغة بسيطة، عن الجسد والعقل والأسئلة الكبرى.',
    'Videos.': 'الفيديوهات.', ', sorted by field. Tap one to watch it on Instagram.': '، مرتبة حسب المجال. اضغط على أي فيديو لمشاهدته على إنستغرام.', 'Every video from': 'كل فيديو من', 'All': 'الكل', 'Watch': 'شاهد',
    'Courses.': 'الدورات.', 'Free, short and practical. Your progress is saved on this device.': 'مجانية وقصيرة وعملية. يُحفظ تقدمك على هذا الجهاز.', 'Start the course': 'ابدأ الدورة', 'Pain science in 5 lessons': 'علم الألم في ٥ دروس', 'Stoicism for athletes': 'الرواقية للرياضيين',
    'Research explained.': 'الأبحاث ببساطة.', 'Studies turned into plain language, with the references at the bottom of every post.': 'دراسات بلغة بسيطة، مع المراجع في أسفل كل مقال.',
    'Pain is an alarm, not a damage meter': 'الألم إنذار وليس مقياساً للضرر', "Tendons love load: why rest isn't the cure": 'الأوتار تحب الحِمل: لماذا الراحة ليست العلاج', 'What the Stoics knew about training': 'ما عرفه الرواقيون عن التدريب',
    // about
    "Hi, I'm": 'مرحباً، أنا', 'Yazan.': 'يزن.', 'See the plans': 'اطّلع على الخطط', 'Background': 'الخلفية', 'Kinesiology student': 'طالب علم حركة', 'Athletic therapy practicum': 'تدريب عملي في العلاج الرياضي', 'First aid coverage': 'تغطية إسعافات أولية', 'Creator': 'صانع محتوى', 'Youth soccer matches': 'مباريات كرة قدم للناشئين',
    'How I work.': 'كيف أعمل.', "Three things I won't compromise on.": 'ثلاثة أمور لا أتنازل عنها.', 'Research first': 'البحث أولاً', 'Honest about limits': 'صراحة في الحدود', 'The whole machine': 'الآلة كاملة',
    'Book a free 15-minute call.': 'احجز مكالمة مجانية لمدة ١٥ دقيقة.', 'Results.': 'النتائج.', 'Real stories from real clients, shared with their permission.': 'قصص حقيقية من عملاء حقيقيين، تُنشر بإذنهم.', 'Worked with me? Share your story.': 'عملت معي؟ شارك قصتك.', 'Send my story': 'أرسل قصتي', 'Request a call': 'اطلب مكالمة', 'Name': 'الاسم',
    // free plan
    'Your free': 'خطتك المجانية', '2-week plan.': 'لأسبوعين.', 'Your first name': 'اسمك الأول', 'Email (so I can send you week 3)': 'البريد الإلكتروني (لأرسل لك الأسبوع الثالث)', 'Build my plan': 'اصنع خطتي', 'Print or save as PDF': 'اطبع أو احفظ PDF',
    'I study kinesiology, work hands-on with athletes, and make videos about how the body, the mind and the big questions of philosophy fit together.': 'أدرس علم الحركة، وأعمل مباشرة مع الرياضيين، وأصنع فيديوهات عن كيف يترابط الجسد والعقل والأسئلة الكبرى في الفلسفة.',
    'Master the Machine started as videos on my Instagram. The idea behind it is simple: your body is the machine you live in. If you understand how it moves, why it hurts and what drives the mind running it, you can train it, fix it and live in it better.': 'بدأ «أتقِن الآلة» كفيديوهات على إنستغرام. الفكرة بسيطة: جسدك هو الآلة التي تعيش فيها. إذا فهمت كيف يتحرك، ولماذا يتألم، وما الذي يحرّك العقل الذي يقوده، تستطيع أن تدرّبه وتصلحه وتعيش فيه بشكل أفضل.',
    "Everything on this site is built on research, and every injury page shows its sources. I'm not a physiotherapist or a doctor, and I'm clear about when you need one.": 'كل ما في هذا الموقع مبني على الأبحاث، وكل صفحة إصابة تعرض مصادرها. لست أخصائي علاج طبيعي ولا طبيباً، وأوضح دائماً متى تحتاج إلى أحدهما.',
    'Exercise science, motor control, care and prevention of athletic injuries, research methods': 'علوم التمرين، التحكم الحركي، رعاية الإصابات الرياضية والوقاية منها، مناهج البحث',
    "Men's Division 1 soccer and youth soccer teams: injury checks, taping and rehab exercises": 'فريق كرة قدم رجال درجة أولى وفرق ناشئين: فحص الإصابات، الربط بالشريط، وتمارين التأهيل',
    'Videos on kinesiology, psychology and philosophy at @yazanjaafari': 'فيديوهات عن علم الحركة وعلم النفس والفلسفة على \u200e@yazanjaafari',
    "Every recommendation is backed by studies you can read yourself. If the evidence is weak, I'll say so.": 'كل توصية مدعومة بدراسات تستطيع قراءتها بنفسك، وإذا كان الدليل ضعيفاً سأقول ذلك.',
    "Coaching and education, not diagnosis. If something needs a physiotherapist or doctor, I'll tell you straight away.": 'تدريب وتثقيف، وليس تشخيصاً. إذا احتاج الأمر إلى أخصائي علاج طبيعي أو طبيب، سأخبرك فوراً.',
    'Pain, performance and motivation are never only physical. We work on the body and the mind together.': 'الألم والأداء والدافع ليست جسدية فقط أبداً. نعمل على الجسد والعقل معاً.',
    "Tell me what you're dealing with and what you want. We'll work out if coaching makes sense, with no pressure either way.": 'أخبرني بما تمر به وما تريده، وسنرى معاً إن كان التدريب مناسباً لك، دون أي ضغط.',
    'What do you want help with?': 'بماذا تريد المساعدة؟',
    'Email or Instagram': 'البريد أو إنستغرام',
    'Best days and times': 'أفضل الأيام والأوقات',
    'Name and sport': 'الاسم والرياضة',
    'What changed for you': 'ما الذي تغيّر لديك',
    "I'm happy for this to appear on the site": 'أوافق على نشر هذا في الموقع',
    "Client stories will appear here once they're shared. No made-up reviews, ever.": 'ستظهر قصص العملاء هنا عندما يشاركونها. لا تقييمات مختلقة أبداً.',
    "The injury finder tells you what's likely going on. A plan gets you through it: the right exercises at the right dose, adjusted every week as you get better.": 'كاشف الإصابات يخبرك بما يحدث على الأرجح، والخطة توصلك إلى التعافي: التمارين الصحيحة بالجرعة الصحيحة، تُعدّل كل أسبوع مع تحسّنك.',
    'For one injury or problem area': 'لإصابة أو منطقة مشكلة واحدة',
    'Rehab plus full training': 'تأهيل مع تدريب كامل',
    'Everything in Guided rehab': 'كل ما في التأهيل الموجّه',
    'Video assessment call to start (45 min)': 'مكالمة تقييم بالفيديو للبدء (٤٥ دقيقة)',
    'Rehab program built for your injury, body and goals': 'برنامج تأهيل مصمم لإصابتك وجسدك وأهدافك',
    'Program updated every two weeks': 'تحديث البرنامج كل أسبوعين',
    'Weekly check-in and progress tracking': 'متابعة أسبوعية وتتبع للتقدم',
    'Exercise form review by video': 'مراجعة أداء التمارين بالفيديو',
    'Messaging support on Instagram': 'دعم بالرسائل على إنستغرام',
    'Return-to-sport or return-to-gym plan': 'خطة العودة إلى الرياضة أو النادي',
    'Two live coaching sessions a month': 'جلستا تدريب مباشرتان شهرياً',
    'Full strength and conditioning program': 'برنامج قوة ولياقة كامل',
    'Pain science and mindset coaching': 'تدريب على علم الألم والعقلية',
    'Priority replies within 24 hours': 'ردود أولوية خلال ٢٤ ساعة',
    'Injury finder with 246 conditions': 'كاشف إصابات يضم ٢٤٦ حالة',
    'Exercise sketches for every condition': 'رسومات تمارين لكل حالة',
    'Research links you can read yourself': 'روابط أبحاث تقرؤها بنفسك',
    'Body systems explorer': 'مستكشف أجهزة الجسم',
    'Pick your plan and describe your injury. Your result from the injury finder is added automatically.': 'اختر خطتك وصِف إصابتك، وتُضاف نتيجتك من كاشف الإصابات تلقائياً.',
    'A video call to look at how you move, what hurts and what you want to get back to.': 'مكالمة فيديو لنرى كيف تتحرك، وما الذي يؤلمك، وما الذي تريد العودة إليه.',
    'A clear plan with exercise sketches, sets, reps and how to progress, sent within 48 hours.': 'خطة واضحة برسومات التمارين والمجموعات والتكرارات وطريقة التقدّم، تصلك خلال ٤٨ ساعة.',
    'Weekly check-ins and form reviews, with the program updated as you improve.': 'متابعة أسبوعية ومراجعة للأداء، مع تحديث البرنامج كلما تحسّنت.',
    'Is this the same as seeing a physiotherapist?': 'هل هذا مثل زيارة أخصائي علاج طبيعي؟',
    'Can I cancel?': 'هل يمكنني الإلغاء؟',
    'What do I need?': 'ماذا أحتاج؟',
    'Where are sessions held?': 'أين تُعقد الجلسات؟',
    'Yes. Monthly plans can be cancelled any time before the next billing date.': 'نعم، يمكن إلغاء الخطط الشهرية في أي وقت قبل موعد الدفع التالي.',
    "Pick what you're dealing with and get a two-week starter plan with drawn exercises, sets and reps, and how to progress. Print it or save it as a PDF.": 'اختر ما تعاني منه واحصل على خطة بداية لأسبوعين مع رسومات التمارين والمجموعات والتكرارات وطريقة التقدّم. اطبعها أو احفظها PDF.',
    "I understand this is general education, not a diagnosis, and I'll stop if pain gets worse.": 'أفهم أن هذا تثقيف عام وليس تشخيصاً، وسأتوقف إذا ازداد الألم.',
    "What's going on?": 'ماذا يحدث؟',
    'Not sure what it is? Use the': 'لست متأكداً؟ استخدم',
    'injury finder': 'كاشف الإصابات',
    'first.': 'أولاً.',
    'Understand how pain works so it stops running your life. Ten minutes a lesson.': 'افهم كيف يعمل الألم كي يتوقف عن التحكم بحياتك. عشر دقائق لكل درس.',
    'Five lessons from Epictetus, Seneca and Marcus Aurelius for training, competing and coming back from injury.': 'خمسة دروس من إبكتيتوس وسينيكا وماركوس أوريليوس للتدريب والمنافسة والعودة من الإصابة.',
    'Free course · 5 lessons': 'دورة مجانية · ٥ دروس',
  };
  const NOTE = 'التفاصيل الطبية وسير المفكرين متوفرة حالياً بالإنجليزية، والترجمة الكاملة قادمة.';
  const KEY = 'mtm-lang', norm = s => s.replace(/\s+/g, ' ').trim();
  let lang = 'en'; try { lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem(KEY) || 'en'; } catch (_) {}
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CANVAS']);
  function tr(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement && !SKIP.has(n.parentElement.tagName) && !n.parentElement.closest('svg,.no-i18n')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    for (const n of list) { const k = norm(n.nodeValue); if (k && AR[k] && n._en == null) { n._en = n.nodeValue; n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), AR[k]); } }
    (root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label]') : []).forEach(el => ['placeholder', 'aria-label'].forEach(a => { const v = el.getAttribute(a); if (v && AR[norm(v)] && !el.dataset['en' + a.replace('-', '')]) { el.dataset['en' + a.replace('-', '')] = v; el.setAttribute(a, AR[norm(v)]); } }));
  }
  let mo = null;
  function apply() {
    const ar = lang === 'ar', h = document.documentElement;
    h.lang = ar ? 'ar' : 'en'; h.dir = ar ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-lang-toggle]').forEach(b => { b.textContent = ar ? 'EN' : 'ع'; b.setAttribute('aria-label', ar ? 'English' : 'العربية'); });
    if (ar) {
      if (!document.getElementById('arFont')) { const l = document.createElement('link'); l.id = 'arFont'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;500&display=swap'; document.head.appendChild(l); }
      tr(document.body);
      if (!document.getElementById('arNote')) { const n = document.createElement('div'); n.id = 'arNote'; n.className = 'ar-note no-i18n'; n.textContent = NOTE; const hd = document.querySelector('header.nav'); hd && hd.after(n); }
      if (!mo) { mo = new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) tr(n); else if (n.nodeType === 3 && n.parentElement) tr(n.parentElement); }); }); mo.observe(document.body, { childList: true, subtree: true }); }
    } else location.reload();
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-lang-toggle]'); if (!b) return; lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(KEY, lang); } catch (_) {} apply(); });
  function init() { if (lang === 'ar') apply(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.MTM_I18N = { AR, set: l => { lang = l; apply(); } };
})();
