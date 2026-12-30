// Stable fragment IDs let readers link to a specific answer in any language.
const anchors=['copy-paste-keyboard','keyboard-iphone','keyboard-download'];
const questions={
  ko:[
    ['복붙키보드는 일반 붙여넣기와 뭐가 다른가요?',
     '방금 복사한 내용을 한 번만 쓸 때는 입력창을 길게 눌러 ‘붙여넣기’를 선택하면 돼요. 복붙키보드는 미리 저장해 둔 문구 중에서 필요한 걸 골라 입력할 때 편해요. 예를 들어 주소를 복사한 뒤에도 저장해 둔 영업시간을 바로 꺼내 쓸 수 있어요.'],
    ['아이폰에 복붙키보드를 설치했는데 키보드 목록에 안 보여요.',
     '설정 → 일반 → 키보드 → 키보드 → 새로운 키보드 추가에서 복붙키보드를 선택하세요. 메시지 입력창을 누른 다음 지구본 키를 길게 눌러 복붙키보드로 바꾸세요. 저장한 문구를 누르면 입력창에 들어가요.'],
    ['복붙키보드는 어디서 내려받나요?',
     '아이폰과 아이패드는 App Store에서, 안드로이드폰은 Google Play에서 받으세요. 아래에서 기기에 맞는 스토어를 선택하면 복붙키보드 설치 페이지로 바로 연결돼요.']
  ],
  en:[
    ['How is a copy paste keyboard different from the Paste button?',
     'To use text you just copied, touch and hold the text field and choose Paste. Paste Keyboard lets you pick from phrases you saved earlier. For example, you can insert your opening hours even if the last thing you copied was your address.'],
    ['I installed Paste Keyboard on my iPhone. How do I switch to it?',
     'Go to Settings → General → Keyboard → Keyboards → Add New Keyboard and select Paste Keyboard. Tap a message field, then touch and hold the globe key and choose Paste Keyboard. Tap a saved phrase to insert it.'],
    ['Where can I download Paste Keyboard?',
     'Choose the App Store link below for iPhone or iPad, or Google Play for Android. Both links take you directly to the app listing.']
  ],
  es:[
    ['¿Qué diferencia hay entre la opción Pegar y un teclado para copiar y pegar?',
     'Si acabas de copiar un texto, mantén pulsado el campo de texto y elige Pegar. Con Teclado de Pegar puedes elegir entre las frases que ya guardaste. Por ejemplo, puedes insertar el horario de tu tienda aunque lo último que hayas copiado sea la dirección.'],
    ['Ya instalé Teclado de Pegar en el iPhone. ¿Cómo lo activo?',
     'Ve a Ajustes → General → Teclado → Teclados → Añadir nuevo teclado y selecciona Teclado de Pegar. Toca el campo de texto de un mensaje, mantén pulsada la tecla del globo y elige Teclado de Pegar. Toca una frase guardada para insertarla.'],
    ['¿Dónde puedo descargar Teclado de Pegar?',
     'Si usas un iPhone o un iPad, elige App Store. Si tienes un móvil Android, elige Google Play. Los enlaces que aparecen a continuación te llevan directamente a la aplicación.']
  ],
  ja:[
    ['通常のペーストとコピペキーボードはどう違いますか？',
     '今コピーした文章を貼り付けるには、入力欄を長押しして「ペースト」を選びます。コピペキーボードなら、あらかじめ保存した文から選べます。たとえば、お店の住所をコピーした直後でも、保存しておいた営業時間を入力できます。'],
    ['iPhoneにインストールしたコピペキーボードに切り替えるには？',
     '「設定」→「一般」→「キーボード」→「キーボード」→「新しいキーボードを追加」でコピペキーボードを選びます。メッセージの入力欄をタップし、地球儀キーを長押ししてコピペキーボードに切り替えます。保存した文をタップすると入力できます。'],
    ['コピペキーボードはどこからダウンロードできますか？',
     'iPhoneとiPadはApp Store、AndroidスマートフォンはGoogle Playからダウンロードできます。下のリンクからアプリのページを開けます。']
  ],
  'zh-Hans':[
    ['用 Paste Keyboard 和直接点“粘贴”有什么区别？',
     '要用刚复制的文字，长按输入框并选择“粘贴”就行。Paste Keyboard 可以让你从之前保存的常用语中挑选。比如刚复制了店铺地址，也能直接输入之前保存的营业时间。'],
    ['iPhone 上安装了 Paste Keyboard，怎么切换过去？',
     '打开“设置”→“通用”→“键盘”→“键盘”→“添加新键盘”，选择 Paste Keyboard。轻点消息输入框，长按地球图标，切换到 Paste Keyboard。点一下保存好的常用语就能输入。'],
    ['在哪里下载 Paste Keyboard？',
     'iPhone 和 iPad 用户请选择下方的 App Store 链接，安卓手机用户请选择 Google Play 链接，即可打开应用下载页面。']
  ],
  'zh-Hant':[
    ['複製貼上鍵盤跟直接按「貼上」有什麼不同？',
     '要用剛複製的文字，長按輸入欄並選擇「貼上」就可以了。複製貼上鍵盤則能讓你從事先儲存的常用語中挑選。即使剛複製的是店家地址，也可以直接輸入之前存好的營業時間。'],
    ['在 iPhone 安裝複製貼上鍵盤後，要怎麼切換？',
     '前往「設定」→「一般」→「鍵盤」→「鍵盤」→「新增鍵盤」，選擇複製貼上鍵盤。點一下訊息輸入欄，長按地球圖示，切換到複製貼上鍵盤。點選存好的常用語就能輸入。'],
    ['哪裡可以下載複製貼上鍵盤？',
     '使用 iPhone 或 iPad，請點選下方的 App Store 連結。使用 Android 手機，請點選 Google Play 連結，就能開啟下載頁面。']
  ]
};

export function keyboardHelp(locale,escape){
  return questions[locale].map(([title,text],i)=>
    `<div class="followup" id="${anchors[i]}"><h3><a href="#${anchors[i]}">${escape(title)}</a></h3><p>${escape(text)}</p></div>`
  ).join('\n');
}
