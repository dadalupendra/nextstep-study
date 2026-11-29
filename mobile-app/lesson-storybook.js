/* Original NEXTSTEP 125-chapter story reader.
 * N5 contains 25 stories; N4-N1 load 100 additional unique stories.
 * No publisher text; independent educational practice, not official JLPT.
 * Photos are illustrative unless a verified word-specific subject is available. */
(()=>{'use strict';
const STORIES=[["朝の学校","school",["月曜日の朝、私はいつもより少し早く家を出ました。空は青く、駅までの道には小さな花が咲いていました。学校に着くと、教室にはまだ二人しかいませんでした。私は窓を開けて、新しい一日の準備をしました。","しばらくすると友達のミナさんが来ました。昨日わからなかった日本語の問題を一緒に考える約束をしていたのです。二人で教科書を開き、言葉の意味を辞書で調べました。正しい答えが見つかったとき、私たちはとても嬉しくなりました。","授業が始まる前に、先生が今日の目標を聞きました。私は毎日少しずつ日本語を話すことだと答えました。先生は、間違えてもいいから自分の言葉で説明してみましょうと言いました。その言葉を聞いて、私は安心して勉強を始めました。"]],["電車での旅","train",["土曜日、私は友達と少し遠い町へ出かけました。駅の案内板を見ながら、電車の時間と乗り場を確認しました。切符を買う前に、帰りの電車も調べました。朝の駅は忙しそうでしたが、私たちは落ち着いて行動しました。","電車の窓からは高い建物や小さな家が見えました。町を離れると、景色は少しずつ緑色に変わっていきました。友達は山の写真を撮り、私は次に訪れたい場所をノートに書きました。隣に座った人が、その町の有名な店を教えてくれました。","目的地に着いてから、私たちは歩いて古い橋を渡りました。途中で道がわからなくなりましたが、駅でもらった地図が役に立ちました。旅の終わりに、知らない場所で新しい経験ができたことを嬉しく思いました。"]],["図書館の約束","library",["学校の近くに静かな図書館があります。ある日、私は試験の勉強をするためにそこへ行きました。入口には新しい本の案内があり、窓のそばには明るい席が並んでいました。私は日本語の本を三冊選びました。","最初の本は少し難しく、知らない漢字がたくさん出てきました。けれども一行ずつ読み、意味を調べると、少しずつ話が理解できました。友達のケンさんも来て、私たちは読んだ内容を短い日本語で説明し合いました。","帰る時間になったとき、私は続きを明日読むことにしました。毎日一冊全部を読む必要はありません。短い時間でも集中して読むことが大切だと思いました。図書館を出ると、夕方の空がきれいでした。"]],["公園での出会い","park",["日曜日の午後、私は近くの公園を散歩しました。池の周りでは子どもたちが遊び、大きな木の下では家族が昼ご飯を食べていました。風が気持ちよかったので、私はベンチに座って本を読み始めました。","少しすると、一人のお年寄りがベンチの近くに来ました。その人は毎朝この公園を歩いているそうです。私たちは季節の花や町の変化について話しました。知らない言葉もありましたが、ゆっくり話してもらうと理解できました。","別れるとき、その人はまた公園で会いましょうと言いました。私は人と話すことも日本語のよい練習になると気づきました。帰り道では今日覚えた表現を何度か声に出してみました。"]],["はじめての料理","food",["今日は友達の家で日本の料理を作ることになりました。私たちは買い物の前に必要な材料を紙に書きました。野菜と米、それから調味料を忘れないように確認しました。店にはいろいろな食べ物が並んでいました。","家に帰ってから、私は野菜を洗い、友達が料理の手順を説明しました。火を強くしすぎて少し心配になりましたが、友達が丁寧に教えてくれました。料理をしている間、材料の名前を日本語で言う練習もしました。","ようやく料理ができあがると、部屋にはいいにおいが広がりました。二人で食べると、とてもおいしかったです。失敗しそうなこともありましたが、一緒に工夫して作った料理は特別な味がしました。"]],["小さな買い物","market",["夕方、私は夕食の材料を買いに商店街へ行きました。野菜の店では今日のおすすめが書かれていました。私は値段を比べてから、新鮮なトマトとじゃがいもを選びました。店員さんは笑顔で袋に入れてくれました。","次の店で牛乳を探していると、商品の置き場所が変わっていました。私は店員さんに牛乳はどこにありますかと聞きました。店員さんは奥の冷蔵庫まで案内してくれました。丁寧にお礼を言うと、相手も嬉しそうでした。","家に帰って買い物したものを並べると、予定していた材料が全部そろっていました。今日の買い物では、必要な言葉を実際に使うことができました。今度は自分で別の料理にも挑戦しようと思います。"]],["雨の日の親切","rain",["朝から雨が降っていたので、私は傘を持って家を出ました。道には水たまりができていて、いつもより歩くのに時間がかかりました。駅に着くと、電車が少し遅れていることがわかりました。","ホームで待っていると、近くにいた人が困った顔をしていました。その人は乗り換えの場所を探していました。私は駅の案内図を一緒に見て、行き方を説明しました。相手は何度もありがとうと言ってくれました。","学校に着いたころには雨が弱くなっていました。遅れそうでしたが、授業には間に合いました。雨の日は少し大変ですが、知らない人を助けられたので、心に残る一日になりました。"]],["新しいアルバイト","work",["私は新しい店でアルバイトを始めました。初日は少し緊張して、いつもより早く店に行きました。先輩が制服の着方や仕事の順番を教えてくれました。私は忘れないように小さなノートに書きました。","昼になるとお客さんが増え、店はとても忙しくなりました。私は注文を聞きながら、聞き取れない言葉があると確認しました。先輩は急がなくても正確に説明することが大切だと言いました。","仕事が終わったあと、私は今日できたことと難しかったことを整理しました。まだ上手にできないこともありますが、明日は今日より少し早く動けそうです。家に帰る道で、次の仕事の日が楽しみになりました。"]],["病院への道","city",["友達が体調を悪くしたので、私は一緒に病院へ行くことになりました。出発する前に診療時間と必要な持ち物を確認しました。友達は少し不安そうだったので、私はゆっくり行こうと話しました。","病院の受付では名前と症状を伝えました。順番を待つ間、私たちは静かな場所に座りました。医師の説明でわからない言葉があったときは、もう一度聞いて確かめました。","診察が終わると、友達は少し安心したようでした。帰りに薬局へ寄り、説明を聞いてから家に戻りました。大切なことは、理解できないままにせず質問することだと思いました。"]],["町のお祭り","festival",["夏の夕方、駅の近くで小さなお祭りが開かれました。通りには色とりどりの飾りがあり、食べ物の店からいいにおいがしていました。私は友達と待ち合わせをして、会場をゆっくり歩きました。","中央の広場では太鼓の音が聞こえました。子どもたちが踊り、周りの人たちは手をたたいて応援していました。私たちは地元の人からお祭りの意味や昔の話を聞きました。","夜になると明かりがつき、町は昼とは違う表情になりました。帰る前に一枚の写真を撮りました。人々が集まって同じ時間を楽しむことの大切さを感じました。"]],["山への散歩","mountain",["朝早く、私は家族と近くの山へ散歩に行きました。山の入口には歩く道と注意事項が書かれていました。私たちは水と食べ物を持ち、無理をしないで進むことにしました。","道の途中では鳥の声が聞こえ、木々の間から遠くの町が見えました。坂道は少し急でしたが、休みながら進むと気持ちよく歩けました。家族は道ばたの花を見つけて、名前を調べていました。","上の広場に着くと、空気が涼しく景色もきれいでした。私たちは写真を撮ったあと、ごみを残さないように片づけました。自然を楽しむためには、周りの環境を大切にする必要があると思いました。"]],["海の一日","sea",["夏休みに友達と海へ行きました。朝の海は静かで、砂浜にはまだ人があまりいませんでした。私は波の音を聞きながら、海辺をゆっくり歩きました。","昼ごろになると、家族連れが増えてにぎやかになりました。私たちは日陰で昼ご飯を食べ、海の安全についての案内を読みました。友達は小さな貝殻を見つけましたが、持ち帰らずにその場所へ戻しました。","夕方の空が赤くなるころ、私たちは駅へ向かいました。朝からたくさん歩いたので少し疲れましたが、楽しい思い出ができました。次は春の海も見に来たいと思いました。"]],["家族への手紙","home",["最近忙しくて家族と長く話せていなかったので、私は手紙を書くことにしました。最初に最近の学校生活や友達のことを書きました。うまく言葉が出てこないところは、少し考えてから書き直しました。","手紙には、新しく覚えた日本語でできるようになったことも書きました。毎日少しずつ勉強していること、困ったときには周りの人が助けてくれることを伝えました。","最後に元気でいてくださいと書いて、封筒に入れました。遠く離れて暮らしていても、言葉で気持ちを伝えることはできます。手紙を出したあと、家族からの返事が待ち遠しくなりました。"]],["忘れ物を探して","school",["授業が終わったあと、私は大切なノートがないことに気づきました。机の中と鞄の中を何度も探しましたが見つかりません。今日どこへ行ったかを思い出して、友達と一緒に確認することにしました。","私たちは教室、図書館、食堂の順番に歩きました。図書館の受付でノートの特徴を説明すると、係の人が忘れ物の箱を見てくれました。そこには青い表紙のノートが一冊ありました。","自分のノートだとわかって、私は安心しました。係の人にお礼を言い、これからは持ち物を確認する習慣をつけようと思いました。友達にも手伝ってくれてありがとうと伝えました。"]],["友達の誕生日","food",["来週は友達の誕生日なので、私たちは小さなお祝いを計画しました。どんな食べ物が好きかを聞き、みんなで準備を分担しました。私はカードに日本語のメッセージを書くことになりました。","当日は学校が終わってから部屋を飾り、料理をテーブルに並べました。友達が来ると、みんなでお誕生日おめでとうと言いました。友達は驚いていましたが、すぐに笑顔になりました。","夜、みんなで一年の思い出を話しました。高い贈り物がなくても、一緒に過ごす時間が何より大切だと感じました。最後に写真を撮って、楽しい一日を終えました。"]],["地域の掃除","park",["日曜日の朝、近所の人たちが集まって公園を掃除しました。私は初めて参加したので、最初に道具の使い方を教えてもらいました。手袋をつけて、道のごみを少しずつ拾いました。","作業をしていると、いろいろな年齢の人と話す機会がありました。知らなかった町の歴史やおすすめの店について聞くことができました。小さな子どもたちも大人と一緒に落ち葉を集めていました。","一時間ほどで公園はきれいになりました。みんなで冷たい水を飲みながら、次の活動について話しました。自分の住んでいる町を大切にする気持ちが少し強くなりました。"]],["新しい挑戦","work",["学校で新しいプロジェクトが始まりました。私たちの班は、毎日の生活を便利にする小さな道具を考えることになりました。まず困っていることを紙に書き、どの問題から解決するか相談しました。","意見が違うこともありましたが、相手の話を最後まで聞くようにしました。使う人の立場を考えると、最初の案よりよい方法が見つかりました。先生にも質問をして、必要な材料を確認しました。","発表の日には緊張しましたが、自分たちで考えたことを順番に説明できました。完璧ではなかったものの、みんなで協力した経験は大きな自信になりました。次は実際に動く形にしたいと思います。"]],["映画館の午後","cinema",["雨が降った午後、私は友達と映画を見に行きました。映画館に着いてから上映時間を確認し、座席を選びました。開演まで少し時間があったので、パンフレットを読みました。","映画には笑う場面も、少し悲しい場面もありました。知らない日本語の表現が出てきましたが、登場人物の動きや表情から意味を考えました。友達も同じ場面が印象に残ったそうです。","映画のあと、近くの店で感想を話しました。同じ映画でも感じ方が違うことが面白いと思いました。家に帰ってから、覚えた表現をノートに書きました。"]],["町の花屋","market",["駅前の花屋には、いつも季節の花が並んでいます。ある日、私はお世話になった人に花を贈りたいと思って店に入りました。色や香りが違うので、どれを選ぶか迷いました。","店員さんに相談すると、花の名前や長く楽しむための方法を教えてくれました。私は明るい色の花を数本選び、小さな紙に感謝の言葉を書きました。店員さんはきれいに包んでくれました。","花を受け取った人は、とても喜んでくれました。気持ちを伝える方法はいろいろありますが、相手のことを考えて選ぶ時間も大切です。私は帰り道にまた花屋へ寄りたいと思いました。"]],["動物を助ける日","park",["公園の近くを歩いていると、一匹の小さな犬が不安そうにしていました。首輪には名前が書いてありましたが、飼い主は見当たりませんでした。私は急に近づかず、少し離れた場所から様子を見ました。","近くの大人に相談すると、地域の案内に連絡する方法を教えてくれました。私たちは安全な場所で待ち、動物を驚かせないようにしました。しばらくして飼い主が見つかりました。","飼い主は何度もお礼を言いました。私はほっとして家に帰りました。困っている動物を見つけたときも、まず安全を確かめ、適切な人に相談することが大切だと学びました。"]],["大切な電話","home",["夜、家族から電話がありました。最近の生活はどうですかと聞かれたので、私は学校や仕事であったことを話しました。家族は静かに聞いてくれました。","私は今勉強している日本語についても説明しました。最初は難しく感じていた言葉が、毎日の会話で少しずつ使えるようになりました。家族も新しいことを学ぶ話をしてくれました。","電話を切る前に、次に話す日を約束しました。短い時間でしたが、声を聞くだけで元気になりました。これからも忙しい日には少し時間を作って、家族と話したいと思いました。"]],["地図を見ながら","city",["私は新しい町に引っ越した友達を訪ねました。初めて行く場所だったので、出発前に地図で駅からの道を調べました。目印になる建物もメモしました。","駅を出ると、思っていたより道が複雑でした。小さな交差点がいくつもあり、私は一度間違った方向へ歩いてしまいました。そこで立ち止まり、地図を確認してから進みました。","友達の家に着くと、温かいお茶を出してくれました。私は道に迷った話をすると、友達は笑ってわかりやすい帰り道を教えてくれました。失敗しても落ち着いて確認することの大切さを感じました。"]],["みんなの運動会","school",["今日は学校で小さな運動会がありました。朝、みんなで会場に集まり、準備運動をしました。私は走るのがあまり得意ではありませんが、友達と参加することにしました。","最初の競技では、班ごとに協力して道具を運びました。途中で落としてしまうこともありましたが、声をかけ合って最後まで続けました。見ている人たちの応援が力になりました。","結果は一位ではありませんでした。それでもみんなで笑い、写真を撮って楽しい時間を過ごしました。大切なのは勝つことだけではなく、協力して一つのことに取り組むことだと思いました。"]],["雪の朝","mountain",["冬の朝、窓を開けると外には雪が積もっていました。屋根も道路も白くなり、いつもの町が違って見えました。私は暖かい服を着て、早めに家を出ました。","道が滑りやすかったので、ゆっくり歩きました。駅の前では人々が雪を片づけていました。私は近くのお店で温かい飲み物を買い、両手で持ちながら電車を待ちました。","午後には空が晴れ、雪が少しずつ溶け始めました。帰り道で小さな雪だるまを見つけて、思わず笑顔になりました。寒い日にも、その日だけの美しい景色があります。"]],["未来の夢","city",["学校で将来の夢について話す時間がありました。私は自分がどんな仕事をしたいのか、まだはっきり決めていませんでした。けれども人の生活に役立つものを作ることに興味があります。","先生は大きな目標だけでなく、今日できる小さな行動を考えてみましょうと言いました。私は毎日新しい言葉を覚え、週に一度自分の考えを発表することを目標にしました。友達もそれぞれの夢を話しました。","帰り道、私は今日書いた目標をもう一度読みました。未来のことは全部わかりませんが、毎日の努力を続けることはできます。少しずつ進み、自分らしい道を見つけたいと思いました。"]]];
const EXPANSIONS=[["教室の黒板には今日の日付と宿題が書いてありました。私は隣の席に鞄を置いてから、昨日のノートを読み返しました。わからない言葉には印をつけ、授業のあとで先生に質問することにしました。","休み時間には、ほかの友達も私たちの話に加わりました。一人では見つからなかった考え方を聞けたので、問題がもっと面白く感じられました。私は説明を聞くだけでなく、自分でも短い文を作ってみました。"],["車内の放送が聞こえると、私たちは次の駅の名前を確認しました。乗り換えの時間は十分ありましたが、知らない場所なので案内をよく見ることにしました。駅員さんに質問すると、丁寧に教えてくれました。","町の小さな市場では、地元で作られた食べ物が売られていました。私たちはおすすめを一つ買い、近くの広場で食べました。食べ物の名前や作り方を聞くことも、旅の楽しみの一つでした。"],["静かな部屋では、ページをめくる音だけが聞こえていました。私は難しい漢字に出会うと、その前後の文をもう一度読みました。意味をすぐ調べる前に、自分で考える時間を作ってみました。","ケンさんは登場人物がなぜそのように行動したのかを質問しました。私たちは同じ文章を読んでいても、少し違うことを考えていました。互いの意見を聞いたことで、物語をより深く理解できました。"],["公園の道には季節の案内が置かれていました。私は春に咲く花と秋に色が変わる木の写真を見比べました。同じ場所でも季節によって景色が変わると知り、また別の日に来たくなりました。","話している間、小さな子どもが落とした帽子を探していました。私たちは一緒に周りを見て、木の近くにある帽子を見つけました。子どもは元気な声でありがとうと言い、家族のところへ走って戻りました。"],["友達はまず野菜を同じくらいの大きさに切るように言いました。私は包丁をゆっくり使い、切った材料を別々の皿に置きました。料理の前に手を洗うことや、使った道具を片づけることも大切でした。","鍋に材料を入れる順番によって、味や食感が変わります。友達は理由を説明しながら、火加減を調整してくれました。私は教えてもらったことを忘れないようにメモし、次は一人でも作れるように練習しました。"],["店の入口には季節の野菜の写真がありました。私はいつも買うものだけでなく、まだ料理したことのない食材にも目を向けました。名前を読んでから使い方を調べると、新しい料理のアイデアが浮かびました。","レジでは買い物袋が必要かと聞かれました。私は持ってきた袋を見せて、必要ありませんと答えました。支払いのあとにはレシートを確認し、買ったものをつぶさないように袋に入れました。"],["電車を待つ人たちは、みんな傘をたたんで並んでいました。私は通路をふさがないように気をつけ、放送を聞きました。急いでいるときほど周りを見ることが必要だと感じました。","困っていた人は日本語を勉強している留学生でした。私たちは簡単な言葉と指さしで案内図を確認しました。説明が伝わったとき、その人の表情が明るくなりました。私も人にわかりやすく話す練習ができました。"],["仕事を始める前、私は店の中の場所をもう一度確認しました。道具をどこに戻すか、困ったときに誰に聞けばよいかを覚えておくと安心です。先輩が一つずつ実際に見せてくれました。","忙しい時間が終わると、先輩は今日の仕事を振り返ろうと言いました。私は注文を聞き返すときの丁寧な表現を教えてもらいました。言葉が正確なら、仕事の間違いも少なくできると感じました。"],["駅から病院までの道にはいくつかの交差点がありました。私たちは信号を確認しながら、無理をせず歩きました。体調がよくないときには、急がず安全に移動することも大切です。","受付で渡された案内には、いくつか専門的な言葉がありました。私は大事な部分を読み、わからないところだけを質問しました。相手の説明を自分の言葉で確認すると、安心して次の手続きに進めました。"],["お祭りの入口では、地域の人たちがパンフレットを配っていました。そこには会場の地図や催し物の時間が書かれていました。私たちは先に見たい場所を決めてから歩き始めました。","食べ物の店では、初めて見る料理の名前を店員さんに聞きました。作り方や味を教えてもらい、小さな一皿を買いました。友達と感想を話していると、隣にいた人もおすすめを教えてくれました。"],["登り始めてしばらくすると、細い道と広い道の分かれ道がありました。私たちは案内板を読んで、安全な道を選びました。歩く速さが違っても、家族が離れないように声をかけ合いました。","休憩場所では水を飲み、持ってきたおにぎりを食べました。遠くの景色を見ると、いつも暮らしている町が小さく見えました。山では天気が変わることもあるので、長く休みすぎないようにしました。"],["海岸には安全に泳げる場所を示した案内がありました。私たちは天気と波の様子を確認し、危険な場所には近づかないことにしました。砂浜を歩くだけでも、新しい景色を楽しめます。","昼食のあと、友達は海の生き物についての話をしました。小さな生き物にも大切な役割があるそうです。私は砂浜に残っていたごみを一つ拾い、近くの箱に捨てました。きれいな海を守りたいと思いました。"],["机の上に写真を置いて、最近の思い出を一つずつ振り返りました。初めて一人で電車に乗った日や、友達に助けてもらった日を思い出しました。どの出来事も今の自分につながっています。","手紙に書く言葉は、いつもの会話と少し違う気がしました。私は難しい表現よりも、家族にわかりやすい言葉を選びました。何度も読み直すうちに、伝えたい気持ちがはっきりしてきました。"],["ノートには授業の大事な説明と、次の試験に向けた計画が書いてありました。もし見つからなければ困ると思い、私は今日の行動を順番に思い出しました。焦っているときほど、落ち着くことが必要です。","受付の人は表紙の色だけでなく、ノートの中に書かれた名前も確認しました。私は自分のものだと説明し、受け取るときにお礼を言いました。忘れ物を届けてくれた人にも感謝したいと思いました。"],["友達の好きな色を思い出しながら、私はカードを選びました。日本語でメッセージを書くときには、相手に伝わりやすい短い文にしました。何度も書き直して、ようやく気に入った言葉ができました。","準備の途中で、予定より早く友達が来そうだとわかりました。私たちは急いで飾りをつけましたが、料理の準備は安全に気をつけました。少し慌ただしくても、みんなで協力すると楽しい時間になりました。"],["公園には落ち葉だけでなく、紙やプラスチックのごみもありました。集めたものは種類ごとに分け、決められた場所へ持っていきました。わからないときには地域の人に確認しました。","近所の人はこの活動を何年も続けているそうです。私は続けることが難しくないかと質問しました。その人は、できる人が少しずつ参加すれば長く続くと教えてくれました。"],["最初の会議では、たくさんの意見が出ました。全部を一度に作ることは難しいので、私たちは必要な機能を三つ選びました。どんな人が使うのかを考えると、優先するものが見えてきました。","作業を分担したあとも、毎日少しずつ進み具合を確認しました。問題が起きたときは一人で抱えず、班のみんなに伝えました。考えを共有することで、解決方法を早く見つけられました。"],["映画館の中では、携帯電話の音が出ないように設定しました。座席に着くと、周りの人の邪魔にならないよう静かに待ちました。開演前の案内も、日本語を聞き取るよい練習になりました。","物語の途中では、登場人物が大切な選択をする場面がありました。私は自分ならどうするか考えました。友達は別の意見を持っていたので、映画のあとに理由を聞くことにしました。"],["花には水の量や置く場所によって長く咲くものがあります。店員さんは小さな説明の紙を見せながら、世話の方法を教えてくれました。私は知らない漢字を確認し、家でも説明を読めるようにしました。","贈る相手の好みを考えると、一番目立つ花を選ぶ必要はないと気づきました。私は落ち着いた色と明るい色を組み合わせてもらいました。包みを受け取ると、温かい気持ちになりました。"],["犬が急に道路へ出てしまわないよう、私たちは静かに周りを見守りました。自分で無理に捕まえようとはしませんでした。何かあったときは、経験のある人や地域の窓口に相談するほうが安全です。","飼い主が来るまでの間、私は首輪に書かれた情報を確認しました。慌てて判断すると危ないこともあります。落ち着いて行動することが、動物にも人にも大切だと感じました。"],["家族は最近の写真を送ってくれました。私は画面を見ながら、知っている場所が少し変わっていることに気づきました。離れて暮らしていても、日々の出来事を共有できるのは嬉しいことです。","話していると、日本語で覚えた便利な表現を家族に教えることになりました。私はゆっくり発音し、簡単な意味を説明しました。自分が教える立場になると、言葉をもっとよく理解できました。"],["道を歩きながら、私は地図にある目印を探しました。大きな建物を見つけると、自分のいる場所がわかりました。地図を読むには、方向だけでなく周りの情報も大切だと感じました。","途中で小さな店に入り、駅から友達の家まで何分ぐらいかかるか聞きました。店員さんはやさしく教えてくれました。地図と実際の景色を比べながら歩くと、少しずつ町の様子がわかってきました。"],["競技の前に、先生が安全のための注意を説明しました。私たちは準備を手伝い、使う道具を決められた場所に並べました。みんなが安心して参加できるようにすることも大切です。","走り終わった友達が疲れていたので、私は水を渡しました。応援してもらうだけでなく、人を応援することも楽しいと感じました。知らなかった友達とも話すきっかけができました。"],["駅までの道には、雪を踏んだ足跡が続いていました。私は日陰の道が滑りやすいことに気づき、手すりがある場所を選んで歩きました。普段と同じ時間に出るだけでは、電車に間に合わないかもしれません。","学校では友達が雪の写真を見せてくれました。ある友達は初めて雪を見たそうです。私たちは寒い国の生活について話し、冬に使う言葉をいくつか覚えました。"],["先生は夢をかなえるために必要な力を考えましょうと言いました。私は日本語を正確に伝える力と、新しい技術を学び続ける力が大切だと書きました。一人では難しいことも、友達と協力すれば前に進めます。","次の日から私は短い学習記録をつけ始めました。できなかったことだけでなく、できるようになったことも書きました。小さな変化が見えると、次の一歩を踏み出す勇気がわいてきました。"]];
const PHOTOS={"school":"photo-1434030216411-0b793f4b4173","train":"photo-1480796927426-f609979314bd","library":"photo-1507842217343-583bb7270b66","park":"photo-1473448912268-2022ce9509d8","food":"photo-1504674900247-0877df9cc836","market":"photo-1498837167922-ddd27525d352","rain":"photo-1519608487953-e999c86e7455","work":"photo-1516321318423-f06f85e504b3","city":"photo-1477959858617-67f85cf4f1df","festival":"photo-1528605248644-14dd04022da1","mountain":"photo-1464822759023-fed622ff2c3b","sea":"photo-1507525428034-b723cf961d3e","home":"photo-1484154218962-a197022b5858","cinema":"photo-1489599849927-2ee91cede3ba"};
const rootLanguage=()=>window.NextStepLanguages?.get('ne')||document.getElementById('nsCourseLang')?.value||'ne';
const el=(tag,klass,text)=>{const n=document.createElement(tag);if(klass)n.className=klass;if(text!==undefined)n.textContent=String(text);return n};
const speak=(text)=>{if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=.84;speechSynthesis.speak(u);return true}catch{return false}};
const translate=(text,source,target)=>window.NextStepTranslate?.requestTranslation(text,source,target)||Promise.reject(Error('Translation is unavailable on this device.'));
const dictLink=word=>'../dictionary/?q='+encodeURIComponent(word);
const googleLink=(word,target)=>'https://translate.google.com/?'+new URLSearchParams({sl:'ja',tl:target,text:word,op:'translate'});
const isJapanese=piece=>/[ぁ-んァ-ヶ一-龠々]/u.test(piece);
const photoFor=story=>PHOTOS[story[1]]?'https://images.unsplash.com/'+PHOTOS[story[1]]+'?auto=format&fit=crop&w=1200&q=78':'';
const WORD_THEMES={
 '学校':'school','教室':'school','勉強':'school','学生':'school','先生':'school','試験':'school',
 '電車':'train','駅':'train','新幹線':'train','切符':'train','乗り場':'train',
 '本':'library','図書館':'library','辞書':'library','教科書':'library','読む':'library',
 '公園':'park','木':'park','花':'park','池':'park','犬':'park','散歩':'park','動物':'park',
 '食べ物':'food','ご飯':'food','食事':'food','料理':'food','野菜':'food','米':'food','食べる':'food',
 '買い物':'market','店':'market','八百屋':'market','売る':'market','商店街':'market',
 '雨':'rain','傘':'rain','天気':'rain','空':'rain',
 '仕事':'work','会社':'work','パソコン':'work','計画':'work','働く':'work',
 '町':'city','道':'city','地図':'city','建物':'city','交通':'city',
 '祭り':'festival','お祭り':'festival','音楽':'festival',
 '山':'mountain','雪':'mountain','自然':'mountain','海':'sea','波':'sea','砂浜':'sea',
 '家':'home','家族':'home','部屋':'home','手紙':'home',
 '映画':'cinema','映画館':'cinema'
};
const storyFor=(n)=>{
 const number=Number(n)||1;
 const record=window.NextStepBookStoryData?.[number];
 if(record?.title&&Array.isArray(record.paragraphs)&&record.paragraphs.length===5){
  return [record.title,record.theme,record.paragraphs];
 }
 if(number>25)return null; // Never silently repeat a different level's chapter.
 const index=number-1,base=STORIES[index],extra=EXPANSIONS[index];
 return [base[0],base[1],[base[2][0],extra[0],base[2][1],extra[1],base[2][2]]];
};
function glossary(words){
 const map=new Map();
 for(const w of words||[]){
  const word=String(w.word||'').trim();
  if(word&&!map.has(word))map.set(word,w);
 }
 return map;
}
// Every Japanese word segment is tappable, including tokens absent from the
// local glossary. Never invent a dictionary meaning for an unknown word.
function wordTokens(text,map){
 const chars=Array.from(String(text));
 const output=[];let i=0;
 let segments=[];
 try{
  if(Intl.Segmenter)segments=Array.from(new Intl.Segmenter('ja',{granularity:'word'}).segment(text));
 }catch{}
 const segmented=new Map(segments.map(s=>[s.index,s]));
 let charToUnit=0;
 for(const c of chars){charToUnit+=c.length}
 let unit=0;
 while(i<chars.length){
  let hit=null,len=0;
  for(let n=Math.min(14,chars.length-i);n>0;n--){
   const candidate=chars.slice(i,i+n).join('');
   if(map.has(candidate)){hit=candidate;len=n;break}
  }
  if(hit){output.push({text:hit,word:true,entry:map.get(hit)});unit+=hit.length;i+=len;continue}
  const seg=segmented.get(unit);
  if(seg){
   const lenArray=Array.from(seg.segment).length;
   output.push({text:seg.segment,word:!!seg.isWordLike&&isJapanese(seg.segment),entry:null});
   i+=lenArray;unit+=seg.segment.length;continue
  }
  output.push({text:chars[i],word:isJapanese(chars[i]),entry:null});unit+=chars[i].length;i++;
 }
 return output;
}
function render(host,opts={}){
 const number=Number(opts.lessonNumber)||1;
 const story=storyFor(number);
 if(!story){
  const notice=el('p','ns-story-load-error','Story chapter '+number+' is temporarily unavailable. Reload this page when connected. Other lesson materials are still accessible.');
  notice.setAttribute('role','status');host.append(notice);return null;
 }
 const map=glossary(opts.words||[]);
 const container=el('section','ns-picture-story');
 container.setAttribute('aria-label','Illustrated Japanese story lesson');
 container.dataset.storyNumber=String(number);
 const cover=el('div','ns-story-cover');
 const badge=el('p','ns-story-badge','📖 NextStep Story Book · '+(opts.level||'JLPT')+' · Lesson '+number);
 const title=el('h3','ns-story-title',story[0]);
 const intro=el('p','ns-story-intro','Original Japanese story · tap any word for its meaning and sound · tap 🔊 to listen');
 const imageWrap=el('figure','ns-story-figure');
 const fallback=el('div','ns-story-photo-fallback','📚 '+story[0]);
 const src=photoFor(story);
 if(src){
  const image=el('img','ns-story-photo');
  image.src=src;image.alt='Illustrative photograph for the story theme: '+story[0];
  image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';
  image.addEventListener('load',()=>{fallback.hidden=true});
  image.addEventListener('error',()=>{image.hidden=true;fallback.hidden=false});
  imageWrap.append(image);
 }
 imageWrap.append(fallback);
 const cap=el('figcaption',null,'Illustrative photo · Unsplash · requires internet');
 imageWrap.append(cap);
 const listen=el('button','ns-story-speak-all','🔊 Listen to full story');
 listen.type='button';
 listen.addEventListener('click',()=>{if(!speak(story[2].join('。')))listen.textContent='🔇 Japanese voice unavailable on this device'});
 cover.append(badge,title,intro,imageWrap,listen);
 const pages=el('div','ns-story-pages');
 const detail=el('dialog','ns-story-dialog');
 detail.setAttribute('aria-label','Japanese word meaning and pronunciation');
 const popup=el('div','ns-story-dialog-body');
 const close=el('button','ns-story-close','✕ Close');
 close.type='button';close.addEventListener('click',()=>detail.close?.()||detail.removeAttribute('open'));
 popup.append(close);
 detail.append(popup);
 const meaningLanguage=(word,entry)=>{
  const lang=rootLanguage();
  const headline=el('h4','ns-story-word-title',word);
  const reading=el('p','ns-story-word-reading',entry?.reading?('読み方 · '+entry.reading):'Japanese word · 文脈で確認しましょう');
  const translateOut=el('p','ns-story-word-meaning','');
  translateOut.setAttribute('role','status');
  const raw=(entry?.meanings||[]).filter(Boolean).slice(0,4).join(' · ');
  const speakButton=el('button','ns-story-word-speak','🔊 Japanese pronunciation');
  speakButton.type='button';speakButton.addEventListener('click',()=>{if(!speak(word))speakButton.textContent='🔇 Voice unavailable'});
  const lookup=el('a','ns-story-word-link','🔎 Japanese Dictionary');
  lookup.href=dictLink(word);
  const back=el('a','ns-story-word-link','🌐 External translation');
  back.href=googleLink(word,lang);back.target='_blank';back.rel='noopener noreferrer';
  const category=WORD_THEMES[word]||null;
  const picture=el('figure','ns-story-word-picture');
  const illustration=el('img','ns-story-word-photo');
  illustration.src=category?
   'https://images.unsplash.com/'+PHOTOS[category]+'?auto=format&fit=crop&w=700&q=72':photoFor(story);
  illustration.alt=category?('Illustrative theme photograph for '+word):('Contextual story photo for '+story[0]);
  illustration.loading='lazy';
  illustration.addEventListener('error',()=>{picture.hidden=true});
  const pictureCaption=el('figcaption',null,category?
   '📷 Related theme image · not an exact definition':
   '📷 Story scene · not a word-specific picture');
  picture.append(illustration,pictureCaption);
  popup.replaceChildren(close,headline,reading,picture,translateOut,speakButton,lookup,back);
  if(lang==='en'&&raw){translateOut.textContent=raw;return}
  const source=raw||word,from=raw?'en':'ja';
  if(from===lang){translateOut.textContent=source;return}
  translateOut.textContent='⏳ Translating to '+lang+'…';
  translate(source,from,lang).then(result=>{
   if(popup.isConnected&&popup.querySelector('.ns-story-word-title')?.textContent===word&&rootLanguage()===lang)
    translateOut.textContent=result;
  }).catch(()=>{if(popup.isConnected){translateOut.textContent=raw?raw+' · Translation is temporarily unavailable.':'No verified local meaning. Translation unavailable; use Dictionary.'}});
 };
 let selectedWord='',selectedEntry=null;
 function openWord(word,entry){
  selectedWord=word;selectedEntry=entry;
  meaningLanguage(word,entry);
  speak(word);
  if(typeof detail.showModal==='function'){if(!detail.open)detail.showModal();}
  else detail.setAttribute('open','');
 }
 story[2].forEach((paragraph,index)=>{
  const page=el('article','ns-story-paragraph');
  const top=el('div','ns-story-paragraph-top');
  top.append(el('span','ns-story-paragraph-num','PAGE '+(index+1)));
  const hear=el('button','ns-story-paragraph-speak','🔊 Listen');
  hear.type='button';
  hear.addEventListener('click',()=>{if(!speak(paragraph))hear.textContent='🔇 Unavailable'});
  const translateButton=el('button','ns-story-paragraph-translate','🌐 Translate paragraph');
  translateButton.type='button';
  const translated=el('p','ns-story-paragraph-meaning');
  translated.hidden=true;
  translateButton.addEventListener('click',async()=>{
   const lang=rootLanguage();
   if(lang==='ja'){translated.textContent=paragraph;translated.hidden=false;return}
   translateButton.disabled=true;translated.textContent='⏳ Translating…';translated.hidden=false;
   try{translated.textContent=await translate(paragraph,'ja',lang)}
   catch{translated.textContent='Translation unavailable. Select smaller words or try again.'}
   finally{translateButton.disabled=false}
  });
  top.append(hear,translateButton);
  const p=el('p','ns-story-japanese');p.lang='ja';
  const tokens=wordTokens(paragraph,map);
  for(const item of tokens){
   if(!item.word){p.append(document.createTextNode(item.text));continue}
   const btn=el('button','ns-story-token',item.text);
   btn.type='button';btn.lang='ja';btn.setAttribute('aria-label',item.text+' · show meaning and sound');
   btn.addEventListener('click',()=>openWord(item.text,item.entry));
   if(item.entry?.reading&&item.entry.reading!==item.text&&document.getElementById('furiganaToggle')?.checked){
    btn.replaceChildren();const ruby=el('ruby',null,item.text);ruby.append(el('rt',null,item.entry.reading));btn.append(ruby)
   }
   p.append(btn);
  }
  page.append(top,p,translated);pages.append(page);
 });
 const note=el('p','ns-story-footnote','📌 Story illustrations show a general theme, not every exact word. Translation is automatic when available, and audio uses your device Japanese voice.');
 container.append(cover,pages,note,detail);
 host.append(container);
 return container;
}
window.NextStepStorybook={render,storyFor,wordTokens};
})();