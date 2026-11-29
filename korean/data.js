/* Original, expandable starter curriculum for NextStep Korean Book.
 * Independent practice content; NOT official TOPIK or EPS-TOPIK questions.
 * Add reviewed word rows to categories to expand the offline collection.
 * Format: Korean | English | Nepali | TOPIK-oriented tier (1-6).
 */
window.KOREAN_BOOK = {
hangul: {
 consonants: [
 ['ㄱ','g/k','기역'],['ㄴ','n','니은'],['ㄷ','d/t','디귿'],['ㄹ','r/l','리을'],
 ['ㅁ','m','미음'],['ㅂ','b/p','비읍'],['ㅅ','s','시옷'],['ㅇ','silent/ng','이응'],
 ['ㅈ','j','지읒'],['ㅊ','ch','치읓'],['ㅋ','k','키읔'],['ㅌ','t','티읕'],
 ['ㅍ','p','피읖'],['ㅎ','h','히읗'],['ㄲ','kk','쌍기역'],['ㄸ','tt','쌍디귿'],
 ['ㅃ','pp','쌍비읍'],['ㅆ','ss','쌍시옷'],['ㅉ','jj','쌍지읒']],
 vowels: [
 ['ㅏ','a','아'],['ㅑ','ya','야'],['ㅓ','eo','어'],['ㅕ','yeo','여'],
 ['ㅗ','o','오'],['ㅛ','yo','요'],['ㅜ','u','우'],['ㅠ','yu','유'],
 ['ㅡ','eu','으'],['ㅣ','i','이'],['ㅐ','ae','애'],['ㅔ','e','에'],
 ['ㅒ','yae','얘'],['ㅖ','ye','예'],['ㅘ','wa','와'],['ㅙ','wae','왜'],
 ['ㅚ','oe','외'],['ㅝ','wo','워'],['ㅞ','we','웨'],['ㅟ','wi','위'],['ㅢ','ui','의']]
},
categories: {
 'Greetings & Courtesy':[
 '안녕하세요|hello (polite)|नमस्कार|1','안녕|hi/bye (informal)|हाइ/बाइ (अनौपचारिक)|1',
 '감사합니다|thank you|धन्यवाद|1','고맙습니다|thank you|धन्यवाद|1','죄송합니다|I am sorry|माफ गर्नुहोस्|1',
 '괜찮아요|it is okay|ठीक छ|1','네|yes|हो|1','아니요|no|होइन|1',
 '안녕히 가세요|goodbye (to one leaving)|जानेलाई बिदा|1','안녕히 계세요|goodbye (to one staying)|बस्नेलाई बिदा|1',
 '처음 뵙겠습니다|pleased to meet you (formal)|भेटेर खुशी लाग्यो|2','잘 부탁드립니다|please take good care of me|सहयोग गरिदिनुहोला|2'],
 'People & Family':[
 '사람|person|व्यक्ति|1','친구|friend|साथी|1','가족|family|परिवार|1','아버지|father|बुबा|1',
 '어머니|mother|आमा|1','형|older brother (male speaker)|दाइ (पुरुष वक्ता)|1',
 '오빠|older brother (female speaker)|दाइ (महिला वक्ता)|1','언니|older sister (female speaker)|दिदी (महिला वक्ता)|1',
 '누나|older sister (male speaker)|दिदी (पुरुष वक्ता)|1','동생|younger sibling|भाइ/बहिनी|1',
 '아이|child|बच्चा|1','선생님|teacher|शिक्षक|1','학생|student|विद्यार्थी|1'],
 'Numbers & Time':[
 '하나|one (native Korean)|एक (कोरियन गणना)|1','둘|two (native Korean)|दुई (कोरियन गणना)|1',
 '셋|three (native Korean)|तीन (कोरियन गणना)|1','넷|four (native Korean)|चार (कोरियन गणना)|1',
 '일|one (Sino-Korean)|एक (चिनियाँ-मूल)|1','이|two (Sino-Korean)|दुई (चिनियाँ-मूल)|1',
 '삼|three (Sino-Korean)|तीन (चिनियाँ-मूल)|1','오늘|today|आज|1','내일|tomorrow|भोलि|1',
 '어제|yesterday|हिजो|1','시간|time/hour|समय/घण्टा|1','분|minute|मिनेट|1',
 '월요일|Monday|सोमबार|1','주말|weekend|सप्ताहन्त|1'],
 'Food & Drinks':[
 '물|water|पानी|1','밥|cooked rice / meal|भात/खाना|1','음식|food|खाना|1',
 '김치|kimchi|किम्ची|1','고기|meat|मासु|1','채소|vegetables|तरकारी|1',
 '과일|fruit|फलफूल|1','우유|milk|दूध|1','커피|coffee|कफी|1',
 '차|tea|चिया|1','빵|bread|रोटी/ब्रेड|1','식당|restaurant|रेस्टुरेन्ट|1',
 '맛있어요|it is delicious|मिठो छ|1'],
 'Transport & Directions':[
 '버스|bus|बस|1','지하철|subway|मेट्रो|1','기차|train|रेल|1',
 '택시|taxi|ट्याक्सी|1','공항|airport|विमानस्थल|1','역|station|स्टेसन|1',
 '왼쪽|left|बायाँ|1','오른쪽|right|दायाँ|1','앞|front|अगाडि|1',
 '뒤|back/behind|पछाडि|1','길|road / way|बाटो|1','표|ticket|टिकट|1'],
 'Places & Home':[
 '집|home/house|घर|1','학교|school|विद्यालय|1','회사|company|कम्पनी|1',
 '병원|hospital|अस्पताल|1','은행|bank|बैंक|1','시장|market|बजार|1',
 '공원|park|पार्क|1','도서관|library|पुस्तकालय|1','화장실|restroom|शौचालय|1',
 '방|room|कोठा|1','문|door|ढोका|1','창문|window|झ्याल|1'],
 'Daily Verbs':[
 '가다|to go|जानु|1','오다|to come|आउनु|1','먹다|to eat|खानु|1',
 '마시다|to drink|पिउनु|1','보다|to see/watch|हेर्नु|1','읽다|to read|पढ्नु|1',
 '쓰다|to write/use|लेख्नु/प्रयोग गर्नु|1','듣다|to listen|सुन्नु|1',
 '말하다|to speak|बोल्नु|1','공부하다|to study|अध्ययन गर्नु|1',
 '일하다|to work|काम गर्नु|1','자다|to sleep|सुत्नु|1',
 '만나다|to meet|भेट्नु|1','사다|to buy|किन्नु|1'],
 'Adjectives & Feelings':[
 '좋다|to be good|राम्रो हुनु|1','나쁘다|to be bad|नराम्रो हुनु|1',
 '크다|to be big|ठूलो हुनु|1','작다|to be small|सानो हुनु|1',
 '많다|to be many|धेरै हुनु|1','적다|to be few|थोरै हुनु|1',
 '빠르다|to be fast|छिटो हुनु|2','느리다|to be slow|ढिलो हुनु|2',
 '덥다|to be hot (weather)|गर्मी हुनु|1','춥다|to be cold (weather)|चिसो हुनु|1',
 '기쁘다|to be glad|खुशी हुनु|2','피곤하다|to be tired|थकित हुनु|2'],
 'Shopping & Money':[
 '돈|money|पैसा|1','가격|price|मूल्य|1','얼마|how much|कति|1',
 '가게|store|पसल|1','물건|item / goods|सामान|1','사이즈|size|साइज|1',
 '계산|calculation/payment|हिसाब/भुक्तानी|2','카드|card|कार्ड|1',
 '현금|cash|नगद|1','영수증|receipt|रसिद|2','할인|discount|छुट|2',
 '비싸다|to be expensive|महँगो हुनु|1'],
 'Work & EPS':[
 '공장|factory|कारखाना|1','직원|employee|कर्मचारी|1','사장님|boss / employer|मालिक|1',
 '작업|task / work operation|कामको प्रक्रिया|2','근무|duty / work shift|ड्युटी|2',
 '출근하다|to go to work|काममा हाजिर हुन जानु|2','퇴근하다|to leave work|कामबाट फर्कनु|2',
 '휴식|rest|आराम|2','급여|pay / wages|तलब|2','계약서|contract document|सम्झौतापत्र|2',
 '안전모|safety helmet|सुरक्षा हेलमेट|2','장갑|gloves|पन्जा|2',
 '기계|machine|मेसिन|2','전기|electricity|बिजुली|2','사고|accident|दुर्घटना|2'],
 'Health & Safety':[
 '아프다|to be ill / hurt|बिरामी/दुखाइ हुनु|1','약|medicine|औषधि|1',
 '의사|doctor|डाक्टर|1','간호사|nurse|नर्स|1','위험|danger|खतरा|2',
 '조심하다|to be careful|सावधान हुनु|2','금지|prohibition|निषेध|2',
 '비상구|emergency exit|आपतकालीन निकास|2','불|fire|आगो|1',
 '신고하다|to report (an incident)|उजुरी/सूचना दिनु|2','다치다|to get injured|घाइते हुनु|2',
 '보호구|protective equipment|सुरक्षा उपकरण|3'],
 'Education & Language':[
 '한국어|Korean language|कोरियन भाषा|1','네팔어|Nepali language|नेपाली भाषा|1',
 '책|book|किताब|1','단어|word|शब्द|1','문법|grammar|व्याकरण|1',
 '문제|question / problem|प्रश्न/समस्या|1','정답|correct answer|सही उत्तर|2',
 '시험|exam|परीक्षा|1','숙제|homework|गृहकार्य|1',
 '발음|pronunciation|उच्चारण|2','뜻|meaning|अर्थ|1','질문|question|प्रश्न|1'],
 'Technology & Communication':[
 '전화|telephone / call|फोन|1','휴대전화|mobile phone|मोबाइल फोन|1',
 '컴퓨터|computer|कम्प्युटर|1','인터넷|internet|इन्टरनेट|1',
 '사진|photograph|फोटो|1','메시지|message|सन्देश|2','주소|address|ठेगाना|1',
 '번호|number|नम्बर|1','비밀번호|password|पासवर्ड|2',
 '연락하다|to contact|सम्पर्क गर्नु|2','보내다|to send|पठाउनु|1'],
 'Intermediate & Advanced':[
 '경험|experience|अनुभव|3','환경|environment|वातावरण|3',
 '사회|society|समाज|3','경제|economy|अर्थतन्त्र|4','문화|culture|संस्कृति|3',
 '교육|education|शिक्षा|3','관계|relationship|सम्बन्ध|3',
 '원인|cause|कारण|4','결과|result|नतिजा|3','해결하다|to solve|समाधान गर्नु|3',
 '발전|development|विकास|4','연구|research|अनुसन्धान|4',
 '정책|policy|नीति|5','지속 가능하다|to be sustainable|दिगो हुनु|5']
},
grammar: [
 {form:'이에요 / 예요',level:1,en:'Polite noun ending: “is/am/are”. Use 이에요 after a consonant, 예요 after a vowel.',ne:'नामपछि “हो/हुँ” भन्ने विनम्र रूप। व्यञ्जनपछि 이에요 र स्वरपछि 예요।',ko:'저는 학생이에요.',exampleNe:'म विद्यार्थी हुँ।',translation:'I am a student.'},
 {form:'은 / 는',level:1,en:'Topic marking: 은 after a final consonant, 는 after a vowel.',ne:'विषय जनाउने particle: व्यञ्जनपछि 은, स्वरपछि 는।',ko:'저는 네팔 사람이에요.',exampleNe:'म नेपाली हुँ।',translation:'I am Nepali.'},
 {form:'이 / 가',level:1,en:'Subject marking: 이 after a final consonant, 가 after a vowel.',ne:'कर्ता जनाउने particle: व्यञ्जनपछि 이, स्वरपछि 가।',ko:'비가 와요.',exampleNe:'पानी परिरहेको छ।',translation:'It is raining.'},
 {form:'을 / 를',level:1,en:'Object marker: 을 after a consonant, 를 after a vowel.',ne:'कर्म जनाउने particle: व्यञ्जनपछि 을, स्वरपछि 를।',ko:'책을 읽어요.',exampleNe:'म किताब पढ्छु।',translation:'I read a book.'},
 {form:'에',level:1,en:'Marks location, destination or time depending on context.',ne:'स्थान, गन्तव्य वा समय जनाउँछ।',ko:'학교에 가요.',exampleNe:'म विद्यालय जान्छु।',translation:'I go to school.'},
 {form:'에서',level:1,en:'Marks the place where an action happens.',ne:'कुनै काम भइरहेको स्थान जनाउँछ।',ko:'집에서 공부해요.',exampleNe:'म घरमा पढ्छु।',translation:'I study at home.'},
 {form:'아/어요',level:1,en:'Common polite present-tense verb ending; the vowel pattern determines the form.',ne:'दैनिक कुराकानीको विनम्र क्रियारूप; मूल स्वरअनुसार रूप बदलिन्छ।',ko:'물을 마셔요.',exampleNe:'म पानी पिउँछु।',translation:'I drink water.'},
 {form:'았/었어요',level:1,en:'Polite past tense; the stem determines which ending is used.',ne:'भूतकालको विनम्र रूप; क्रियाको स्वरअनुसार रूप फरक हुन्छ।',ko:'어제 공부했어요.',exampleNe:'मैले हिजो पढेँ।',translation:'I studied yesterday.'},
 {form:'(으)세요',level:1,en:'Polite request, command or honorific ending.',ne:'विनम्र अनुरोध वा आदेश/आदर जनाउने रूप।',ko:'여기에 앉으세요.',exampleNe:'कृपया यहाँ बस्नुहोस्।',translation:'Please sit here.'},
 {form:'안 / -지 않다',level:2,en:'Ways to negate a verb or adjective.',ne:'क्रिया वा विशेषणको नकारात्मक रूप बनाउने तरिका।',ko:'저는 커피를 안 마셔요.',exampleNe:'म कफी पिउँदिनँ।',translation:'I do not drink coffee.'},
 {form:'못 / -지 못하다',level:2,en:'Express inability to do something.',ne:'कुनै काम गर्न नसक्ने अवस्था जनाउँछ।',ko:'오늘은 못 가요.',exampleNe:'आज म जान सक्दिनँ।',translation:'I cannot go today.'},
 {form:'고 싶다',level:2,en:'Express a desire to do something.',ne:'केही गर्न इच्छा भएको जनाउँछ।',ko:'한국어를 배우고 싶어요.',exampleNe:'म कोरियन भाषा सिक्न चाहन्छु।',translation:'I want to learn Korean.'},
 {form:'(으)ㄹ 거예요',level:2,en:'Common future plan or prediction ending.',ne:'भविष्यको योजना वा अनुमान व्यक्त गर्ने रूप।',ko:'내일 갈 거예요.',exampleNe:'म भोलि जानेछु।',translation:'I will go tomorrow.'},
 {form:'고 있다',level:2,en:'Express an ongoing action.',ne:'अहिले भइरहेको काम व्यक्त गर्छ।',ko:'지금 일하고 있어요.',exampleNe:'म अहिले काम गर्दै छु।',translation:'I am working now.'},
 {form:'아/어서',level:2,en:'Links actions or expresses a cause, depending on context.',ne:'कामहरू जोड्न वा कारण व्यक्त गर्न प्रयोग हुन्छ।',ko:'배가 아파서 쉬어요.',exampleNe:'पेट दुखेकाले आराम गर्छु।',translation:'I rest because my stomach hurts.'},
 {form:'지만',level:2,en:'Connects two clauses in contrast: “but/although”.',ne:'विपरीत अर्थ भएका दुई वाक्य जोड्छ।',ko:'어렵지만 재미있어요.',exampleNe:'गाह्रो छ, तर रमाइलो छ।',translation:'It is hard but interesting.'},
 {form:'(으)면',level:2,en:'Conditional ending meaning “if/when”.',ne:'“यदि/भएमा” भन्ने सर्त जनाउने रूप।',ko:'시간이 있으면 전화하세요.',exampleNe:'समय छ भने फोन गर्नुहोस्।',translation:'Call if you have time.'},
 {form:'(으)ㄹ 수 있다',level:2,en:'Express the ability or possibility to do something.',ne:'कुनै काम गर्न सकिने क्षमता वा सम्भावना जनाउँछ।',ko:'한국어를 읽을 수 있어요.',exampleNe:'म कोरियन पढ्न सक्छु।',translation:'I can read Korean.'},
 {form:'아/어야 하다',level:2,en:'Express an obligation: “must/need to”.',ne:'कुनै काम गर्नैपर्ने बाध्यता जनाउँछ।',ko:'안전모를 써야 해요.',exampleNe:'सुरक्षा हेलमेट लगाउनैपर्छ।',translation:'You must wear a safety helmet.'},
 {form:'(으)려고 하다',level:3,en:'Express intention or a planned action.',ne:'कुनै काम गर्ने योजना वा उद्देश्य जनाउँछ।',ko:'한국에 가려고 해요.',exampleNe:'म कोरिया जाने विचारमा छु।',translation:'I intend to go to Korea.'},
 {form:'는데 / (으)ㄴ데',level:3,en:'Provides background, contrast or context for what follows.',ne:'पछिको वाक्यका लागि पृष्ठभूमि वा विपरीत सन्दर्भ दिन्छ।',ko:'비가 오는데 우산이 없어요.',exampleNe:'पानी परिरहेको छ तर मसँग छाता छैन।',translation:'It is raining, but I have no umbrella.'},
 {form:'(으)ㄴ 적이 있다',level:3,en:'Express past experience of doing something.',ne:'पहिले कुनै काम गरेको अनुभव जनाउँछ।',ko:'한국에 간 적이 있어요.',exampleNe:'म पहिले कोरिया गएको छु।',translation:'I have been to Korea.'},
 {form:'-뿐만 아니라',level:4,en:'After a noun: “not only… but also…”.',ne:'नामपछि “मात्र होइन, साथै” भन्ने थप अर्थ जनाउँछ।',ko:'한국어뿐만 아니라 영어도 공부해요.',exampleNe:'म कोरियन मात्र होइन, अंग्रेजी पनि पढ्छु।',translation:'I study not only Korean but also English.'},
 {form:'(으)므로',level:4,en:'Formal written reason or cause: “because/since”.',ne:'औपचारिक लिखित कारण जनाउने रूप।',ko:'위험하므로 들어가지 마세요.',exampleNe:'खतरा भएकोले भित्र नजानुहोस्।',translation:'Since it is dangerous, do not enter.'},
 {form:'(으)ㄹ수록',level:4,en:'Expresses “the more… the more…”.',ne:'“जति … त्यति …” सम्बन्ध व्यक्त गर्छ।',ko:'연습할수록 좋아져요.',exampleNe:'जति अभ्यास गर्‍यो त्यति राम्रो हुँदै जान्छ।',translation:'The more you practice, the better it gets.'},
 {form:'-는 반면에',level:5,en:'Formal contrast between two situations.',ne:'दुई अवस्थाबीच औपचारिक तुलना/विरोध व्यक्त गर्छ।',ko:'도시는 편리한 반면에 복잡해요.',exampleNe:'सहर सुविधाजनक भए पनि भीडभाड हुन्छ।',translation:'The city is convenient but crowded.'}
],
dialogues: [
 {title:'Introducing yourself',titleKo:'자기소개',level:1,lines:[['안녕하세요. 저는 라마예요.','Hello. I am Rama.','नमस्कार। म रामा हुँ।'],['안녕하세요. 저는 민수예요.','Hello. I am Minsu.','नमस्कार। म मिन्सु हुँ।'],['만나서 반가워요.','Nice to meet you.','भेटेर खुशी लाग्यो।']]},
 {title:'At a restaurant',titleKo:'식당에서',level:1,lines:[['무엇을 드릴까요?','What would you like?','के दिनु होला?'],['비빔밥 하나 주세요.','One bibimbap, please.','एक बिबिम्बाप दिनुहोस्।'],['네, 알겠습니다.','Yes, understood.','हुन्छ, बुझें।']]},
 {title:'Asking directions',titleKo:'길 묻기',level:1,lines:[['지하철역이 어디에 있어요?','Where is the subway station?','मेट्रो स्टेसन कहाँ छ?'],['저기 오른쪽에 있어요.','It is over there on the right.','उता दायाँपट्टि छ।'],['감사합니다.','Thank you.','धन्यवाद।']]},
 {title:'Shopping',titleKo:'쇼핑하기',level:2,lines:[['이거 얼마예요?','How much is this?','यो कति पर्छ?'],['만 원이에요.','It is ten thousand won.','दस हजार वन हो।'],['카드로 계산할게요.','I will pay by card.','कार्डले तिर्छु।']]},
 {title:'Workplace safety',titleKo:'작업장 안전',level:2,lines:[['작업 전에 안전모를 쓰세요.','Wear a safety helmet before work.','कामअघि सुरक्षा हेलमेट लगाउनुहोस्।'],['네, 장갑도 껴야 해요?','Yes. Do I also need gloves?','हुन्छ। पन्जा पनि लगाउनुपर्छ?'],['네, 꼭 끼세요.','Yes, be sure to wear them.','हो, अवश्य लगाउनुहोस्।']]},
 {title:'Requesting leave',titleKo:'휴가 신청',level:2,lines:[['오늘 몸이 아파요.','I feel sick today.','आज बिरामी छु।'],['병원에 가세요.','Please go to the hospital.','अस्पताल जानुहोस्।'],['내일 다시 연락하겠습니다.','I will contact you again tomorrow.','भोलि फेरि सम्पर्क गर्नेछु।']]},
 {title:'University discussion',titleKo:'대학 토론',level:3,lines:[['이번 발표 주제는 환경 문제예요.','This presentation is about environmental issues.','यो प्रस्तुति वातावरणीय समस्याबारे हो।'],['자료를 어떻게 준비했어요?','How did you prepare the materials?','सामग्री कसरी तयार गर्नुभयो?'],['여러 보고서를 비교했어요.','I compared several reports.','मैले धेरै प्रतिवेदन तुलना गरें।']]}
],
readings: [
 {level:1,title:'My morning',titleKo:'나의 아침',ko:'저는 아침 일곱 시에 일어나요. 물을 마시고 아침을 먹어요. 여덟 시에 학교에 가요.',en:'I wake up at seven in the morning. I drink water and eat breakfast. I go to school at eight.',ne:'म बिहान सात बजे उठ्छु। पानी पिउँछु र बिहानको खाना खान्छु। आठ बजे विद्यालय जान्छु।',q:'이 사람은 몇 시에 학교에 가요?',options:['여덟 시','일곱 시','아홉 시','열 시'],answer:0},
 {level:1,title:'At the market',titleKo:'시장에서',ko:'오늘은 토요일이에요. 저는 시장에서 사과와 우유를 사요. 사과가 아주 맛있어요.',en:'Today is Saturday. I buy apples and milk at the market. The apples are very tasty.',ne:'आज शनिबार हो। म बजारमा स्याउ र दूध किन्छु। स्याउ निकै मिठो छ।',q:'어디에서 사과를 사요?',options:['시장에서','학교에서','병원에서','공항에서'],answer:0},
 {level:2,title:'A Korean class',titleKo:'한국어 수업',ko:'저는 네팔에서 왔어요. 한국어를 공부한 지 여섯 달이 되었어요. 매일 새로운 단어를 외우고 친구와 대화해요.',en:'I came from Nepal. It has been six months since I began studying Korean. Every day I memorize new words and speak with a friend.',ne:'म नेपालबाट आएको हुँ। कोरियन पढ्न थालेको छ महिना भयो। हरेक दिन नयाँ शब्द सम्झन्छु र साथीसँग कुराकानी गर्छु।',q:'매일 무엇을 해요?',options:['단어를 외우고 대화해요','운동만 해요','여행해요','책을 팔아요'],answer:0},
 {level:2,title:'Safety at the factory',titleKo:'공장 안전',ko:'공장에서는 안전이 가장 중요합니다. 일을 시작하기 전에 안전모와 장갑을 착용하세요. 기계에 문제가 생기면 바로 관리자에게 알리세요.',en:'Safety is most important at a factory. Wear a helmet and gloves before starting work. Tell a supervisor immediately if a machine has a problem.',ne:'कारखानामा सुरक्षा सबैभन्दा महत्त्वपूर्ण हुन्छ। कामअघि हेलमेट र पन्जा लगाउनुहोस्। मेसिनमा समस्या आए तुरुन्त सुपरभाइजरलाई खबर गर्नुहोस्।',q:'기계에 문제가 생기면 어떻게 해야 해요?',options:['관리자에게 알려요','그냥 계속 일해요','집에 숨겨요','사진만 찍어요'],answer:0},
 {level:3,title:'Learning with consistency',titleKo:'꾸준한 공부',ko:'언어를 배우는 데에는 꾸준한 연습이 필요하다. 하루에 짧은 시간이라도 읽기와 듣기를 반복하면 표현이 점차 익숙해진다. 틀린 답을 다시 확인하는 습관도 중요하다.',en:'Learning a language requires consistent practice. Repeating reading and listening even briefly each day gradually builds familiarity. Reviewing wrong answers matters too.',ne:'भाषा सिक्न नियमित अभ्यास चाहिन्छ। दैनिक थोरै समय भए पनि पढाइ र सुनाइ दोहोर्याउँदा अभिव्यक्ति चिनिन थाल्छ। गलत उत्तर पुनः हेर्ने बानी पनि महत्त्वपूर्ण छ।',q:'글의 중심 내용은 무엇인가요?',options:['꾸준히 연습하는 것이 중요하다','하루에 오래 쉬어야 한다','듣기만 공부하면 된다','시험을 보지 않아야 한다'],answer:0},
 {level:4,title:'Public transport',titleKo:'대중교통',ko:'대중교통의 이용이 늘어나면 도시의 교통 혼잡을 줄이는 데 도움이 될 수 있다. 그러나 이용자가 편리하게 이동하려면 노선 정보와 환승 안내가 정확하게 제공되어야 한다.',en:'More public transport use can reduce urban traffic congestion, but accurate route and transfer information is needed for convenient journeys.',ne:'सार्वजनिक यातायातको प्रयोग बढ्दा शहरको ट्राफिक भीड कम हुन सक्छ। तर यात्रुहरूलाई सजिलो बनाउन रुट र परिवर्तनबारे सही जानकारी चाहिन्छ।',q:'글쓴이가 강조하는 것은 무엇인가요?',options:['정확한 교통 정보','자동차 가격','새 도로의 색','주차장 청소'],answer:0},
 {level:5,title:'Environment and policy',titleKo:'환경 정책',ko:'환경 정책의 효과를 평가할 때에는 단기적인 비용뿐만 아니라 장기적인 사회적 이익도 고려해야 한다. 특히 정책의 영향을 받는 사람들의 의견을 수렴하는 과정이 중요하다.',en:'Environmental policy assessment must consider long-term social benefits as well as short-term costs. Consulting affected people is especially important.',ne:'वातावरण नीतिको मूल्याङ्कनमा छोटो अवधिको लागत मात्र होइन, दीर्घकालीन सामाजिक लाभ पनि हेर्नुपर्छ। प्रभावित मानिसको धारणा सुन्नु विशेष महत्त्वपूर्ण छ।',q:'정책 평가에서 중요하다고 한 것은?',options:['장기적인 이익과 의견 수렴','비용만 줄이기','의견 무시하기','결과 공개하지 않기'],answer:0},
 {level:6,title:'Research communication',titleKo:'연구 결과 전달',ko:'과학적 성과가 사회적으로 의미를 가지려면 연구 결과의 정확성만큼이나 전달 방식의 명확성도 중요하다. 전문 용어를 쉽게 풀어 설명하면서도 불확실성을 숨기지 않는 태도가 신뢰 형성의 기초가 된다.',en:'For science to matter socially, clear communication is as important as accurate findings. Explaining jargon plainly without hiding uncertainty builds trust.',ne:'वैज्ञानिक उपलब्धि समाजमा उपयोगी हुन नतिजाको शुद्धताजत्तिकै स्पष्ट प्रस्तुति महत्त्वपूर्ण हुन्छ। जटिल शब्द सजिलो गरी बुझाउँदा अनिश्चितता नलुकाउनु विश्वासको आधार हो।',q:'필자의 주장과 가장 가까운 것은?',options:['정확하고 투명하게 소통해야 한다','불확실성을 항상 숨겨야 한다','전문 용어만 사용해야 한다','연구 결과를 발표하지 말아야 한다'],answer:0}
],
writingPrompts: [
 {level:1,ko:'자기소개를 두 문장으로 쓰세요.',en:'Write two sentences introducing yourself.',ne:'आफ्नो परिचय दुई वाक्यमा लेख्नुहोस्।',sample:'안녕하세요. 저는 네팔 사람이에요.'},
 {level:2,ko:'어제 한 일을 세 문장으로 쓰세요.',en:'Write three sentences about what you did yesterday.',ne:'हिजो के गर्नुभयो भन्ने तीन वाक्य लेख्नुहोस्।',sample:'어제 학교에 갔어요. 한국어를 공부했어요. 집에서 쉬었어요.'},
 {level:3,ko:'한국어 공부 방법을 설명하세요.',en:'Explain how you study Korean.',ne:'तपाईं कोरियन कसरी पढ्नुहुन्छ भनेर लेख्नुहोस्।',sample:'저는 매일 한국어 단어를 외우고 한국어로 대화하려고 노력합니다.'},
 {level:4,ko:'대중교통의 장단점을 설명하세요.',en:'Explain the advantages and disadvantages of public transport.',ne:'सार्वजनिक यातायातको फाइदा र बेफाइदा लेख्नुहोस्।',sample:'대중교통은 경제적이지만 혼잡할 때도 있습니다.'},
 {level:5,ko:'환경 보호를 위한 정책을 제안하세요.',en:'Suggest a policy for environmental protection.',ne:'वातावरण संरक्षणको नीति प्रस्ताव गर्नुहोस्।',sample:'쓰레기 배출을 줄이기 위한 교육과 제도적 지원이 필요합니다.'},
 {level:6,ko:'기술 발전과 사회적 책임의 관계를 논하세요.',en:'Discuss technology and social responsibility.',ne:'प्रविधि विकास र सामाजिक जिम्मेवारीबारे तर्क लेख्नुहोस्।',sample:'기술의 발전은 효율을 높일 수 있지만 사회적 책임에 대한 논의도 함께 이루어져야 합니다.'}
]
};