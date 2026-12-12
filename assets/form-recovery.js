/* メール本文は明示操作のときだけ端末内で作る。フォームの送信や計測は行わない。 */
(function () {
  'use strict';
  var form = document.querySelector('[data-contact-form]');
  if (!form) return;
  var recovery = form.querySelector('[data-form-recovery]');
  if (!recovery) return;
  var preview = recovery.querySelector('[data-mail-preview]');
  var body = recovery.querySelector('[data-mail-body]');
  var message = recovery.querySelector('[data-mail-message]');
  var address = form.querySelector('[data-form-mail]').getAttribute('href');
  var labels = {
    place: 'お部屋のある市区町村', body: 'ご相談内容', mail: 'メールアドレス',
    tel: '電話番号', when: 'お電話の時間帯', name: 'お名前', role: 'お立場',
    handoff: '業者へのお取次ぎ', consent: '連絡先・相談内容の利用への同意',
    '入口': '入口', '依頼内容': '依頼内容', '間取り': '間取り',
    '見つかるまでの日数': '見つかるまでの日数', '地域': '地域', '表示した目安': '表示した目安'
  };

  function mailBody() {
    var fields = new FormData(form);
    var lines = [];
    var topics = Array.from(form.querySelectorAll('.contact-chips input:checked'), function (input) {
      return input.closest('label').textContent.trim();
    });
    if (topics.length) lines.push('お聞きになりたいこと：' + topics.join('、'));
    for (var key of Object.keys(labels)) {
      var value = fields.get(key);
      if (typeof value === 'string' && value.trim()) lines.push(labels[key] + '：' + value);
    }
    return lines.join('\r\n');
  }

  function showForCopy(text, hint) {
    preview.hidden = false;
    body.value = text;
    body.focus();
    body.select();
    message.textContent = hint;
  }

  recovery.querySelector('[data-mail-compose]').addEventListener('click', function () {
    if (!form.reportValidity()) return;
    var text = mailBody();
    var subjectField = form.querySelector('[name="_subject"]');
    var subject = subjectField ? subjectField.value : 'はじめての特殊清掃へのご相談';
    var url = address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
    if (url.length > 1800) {
      showForCopy(text, '本文が長いため、全文を選択しました。コピーして、下のメール窓口から開いたメールに貼り付けてください。');
      return;
    }
    message.textContent = 'メールアプリが開かない場合は「メール本文をコピー」をお使いください。';
    try {
      window.location.assign(url);
    } catch (_) {
      showForCopy(text, 'メールアプリを開けませんでした。選択した全文をコピーして、メールに貼り付けてください。');
    }
  });

  recovery.querySelector('[data-mail-copy]').addEventListener('click', async function () {
    if (!form.reportValidity()) return;
    var text = mailBody();
    try {
      await navigator.clipboard.writeText(text);
      message.textContent = '本文をコピーしました。下のメール窓口から開いたメールに貼り付けてください。';
    } catch (_) {
      showForCopy(text, '全文を選択しました。端末のコピー操作でコピーし、メールに貼り付けてください。');
    }
  });

  form.addEventListener('input', function () {
    message.textContent = '';
    if (preview.hidden) return;
    if (form.checkValidity()) {
      body.value = mailBody();
    } else {
      body.value = '';
      preview.hidden = true;
    }
  });
  var quiz = form.closest('[data-mitsu]');
  if (quiz) {
    quiz.addEventListener('click', function (event) {
      if (event.target.closest('[data-back]')) {
        body.value = '';
        preview.hidden = true;
        message.textContent = '';
      }
    });
  }
  recovery.querySelector('[data-mail-actions]').hidden = false;
})();
