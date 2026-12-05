/*
 * 계정 페이지 문구. 영어와 한국어를 함께 담는다(랜딩 text.js 와 같은 방식).
 *
 * 오류 문구 키는 웹 서비스 응답의 message_key(web.error.*)와 비밀번호 규칙
 * 키(account.rule.*)를 그대로 쓴다. {min} 같은 자리는 응답의 params 로 채운다.
 * 영어는 영국 철자를 쓴다.
 */

'use strict';

window.ACCOUNT_TEXT = {
  'title': { en: 'Account', ko: '계정' },
  'nav.back': { en: '← The Karnas Chronicles', ko: '← 카르나스 연대기' },
  'loading': { en: 'Loading…', ko: '불러오는 중…' },

  'login.title': { en: 'Log in', ko: '로그인' },
  'login.note': {
    en: 'Use the same username and password as in the game. New accounts are made in the game.',
    ko: '게임과 같은 아이디와 비밀번호를 씁니다. 새 계정은 게임에서 만듭니다.'
  },
  'login.submit': { en: 'Log in', ko: '로그인' },
  'field.username': { en: 'Username', ko: '아이디' },
  'field.password': { en: 'Password', ko: '비밀번호' },

  'mfa.title': { en: 'Two-step check', ko: '2단계 확인' },
  'mfa.code': { en: 'Code from your authenticator app', ko: '인증 앱의 코드' },
  'mfa.recovery': { en: 'Recovery code', ko: '복구 코드' },
  'mfa.submit': { en: 'Continue', ko: '계속' },
  'mfa.use_recovery': { en: 'Use a recovery code instead', ko: '복구 코드로 하기' },
  'mfa.use_code': { en: 'Use the app code instead', ko: '앱 코드로 하기' },

  'home.username': { en: 'Username', ko: '아이디' },
  'home.mfa': { en: 'Two-step login', ko: '2단계 인증' },
  'home.mfa.on': { en: 'On', ko: '켜짐' },
  'home.mfa.off': { en: 'Off', ko: '꺼짐' },
  'home.recovery_left': { en: 'Recovery codes left', ko: '남은 복구 코드' },
  'home.market_hold': { en: 'Market hold until', ko: '경매장 보류 끝' },
  'home.must_change': {
    en: 'Please change your password before doing anything else.',
    ko: '다른 일을 하기 전에 비밀번호를 바꿔 주세요.'
  },
  'home.resetup': {
    en: 'You logged in with a recovery code. Set up two-step login again with your app.',
    ko: '복구 코드로 로그인했습니다. 인증 앱으로 2단계 인증을 다시 설정해 주세요.'
  },
  'home.no_mfa': {
    en: 'Two-step login is off. The market will need it.',
    ko: '2단계 인증이 꺼져 있습니다. 경매장을 쓰려면 켜야 합니다.'
  },

  'action.market': { en: 'Market', ko: '경매장' },
  'action.setup': { en: 'Set up two-step login', ko: '2단계 인증 설정' },
  'action.password': { en: 'Change password', ko: '비밀번호 바꾸기' },
  'action.codes': { en: 'New recovery codes', ko: '복구 코드 새로 받기' },
  'action.disable': { en: 'Turn off two-step login', ko: '2단계 인증 끄기' },
  'action.logout': { en: 'Log out', ko: '로그아웃' },
  'action.logout_all': { en: 'Log out on every device', ko: '모든 기기에서 로그아웃' },
  'action.cancel': { en: 'Cancel', ko: '취소' },

  'setup.title': { en: 'Set up two-step login', ko: '2단계 인증 설정' },
  'setup.step1': {
    en: 'Open an authenticator app such as Authy or Google Authenticator and add an account.',
    ko: 'Authy 나 Google Authenticator 같은 인증 앱을 열고 계정을 추가합니다.'
  },
  'setup.step2': { en: 'Scan this code, or type in the key below.', ko: '이 코드를 찍거나 아래 키를 직접 넣습니다.' },
  'setup.key': { en: 'Key', ko: '키' },
  'setup.step3': { en: 'Enter the 6-digit code the app shows', ko: '앱에 나온 6자리 코드를 넣습니다' },
  'setup.submit': { en: 'Turn on', ko: '켜기' },

  'codes.title': { en: 'Recovery codes', ko: '복구 코드' },
  'codes.note': {
    en: 'Each code works once, if you lose your phone. They are shown only now. Keep them somewhere safe, away from your phone.',
    ko: '휴대폰을 잃었을 때 코드 하나를 한 번씩 쓸 수 있습니다. 지금만 보여 줍니다. 휴대폰이 아닌 안전한 곳에 적어 두세요.'
  },
  'codes.done': { en: 'I have saved them', ko: '적어 두었습니다' },
  'codes.new_title': { en: 'New recovery codes', ko: '복구 코드 새로 받기' },
  'codes.new_note': { en: 'Your old codes stop working.', ko: '전에 받은 코드는 더 쓸 수 없습니다.' },
  'codes.submit': { en: 'Make new codes', ko: '새 코드 받기' },

  'password.title': { en: 'Change password', ko: '비밀번호 바꾸기' },
  'password.note': {
    en: 'At least 8 characters. The game uses the new password from the next login, and anyone logged in to the game with this account is logged out.',
    ko: '8자 이상입니다. 게임도 다음 로그인부터 새 비밀번호를 쓰고, 지금 이 계정으로 게임에 들어와 있는 접속은 끊깁니다.'
  },
  'password.current': { en: 'Current password', ko: '지금 비밀번호' },
  'password.new': { en: 'New password', ko: '새 비밀번호' },
  'password.confirm': { en: 'New password again', ko: '새 비밀번호 확인' },
  'password.submit': { en: 'Change password', ko: '비밀번호 바꾸기' },
  'password.mismatch': { en: 'The two new passwords are different.', ko: '새 비밀번호 두 칸이 다릅니다.' },
  'password.done': { en: 'Password changed.', ko: '비밀번호를 바꿨습니다.' },

  'disable.title': { en: 'Turn off two-step login', ko: '2단계 인증 끄기' },
  'disable.note': { en: 'Without it you cannot use the market.', ko: '끄면 경매장을 쓸 수 없습니다.' },
  'disable.submit': { en: 'Turn off', ko: '끄기' },
  'disable.done': { en: 'Two-step login is off.', ko: '2단계 인증을 껐습니다.' },

  'footer.lost': {
    en: 'Lost your password or your phone? Ask on Discord and an admin will check it is you.',
    ko: '비밀번호나 휴대폰을 잃었다면 디스코드에 알려 주세요. 관리자가 본인인지 확인한 뒤 도와드립니다.'
  },

  'web.error.auth_failed': { en: 'Wrong username or password.', ko: '아이디나 비밀번호가 맞지 않습니다.' },
  'web.error.locked': {
    en: 'Too many failed tries. Try again in {minutes} min.',
    ko: '실패가 너무 많습니다. {minutes}분 뒤에 다시 해 주세요.'
  },
  'web.error.rate_limited': { en: 'Too many tries from here. Wait a while.', ko: '이 곳에서 시도가 너무 많습니다. 잠시 기다려 주세요.' },
  'web.error.session_expired': { en: 'You have been logged out. Log in again.', ko: '로그아웃되었습니다. 다시 로그인해 주세요.' },
  'web.error.mfa_required': { en: 'Finish the two-step check first.', ko: '2단계 확인을 먼저 해 주세요.' },
  'web.error.mfa_invalid': { en: 'That code did not work. Wait for the next one.', ko: '코드가 맞지 않습니다. 다음 코드로 해 주세요.' },
  'web.error.mfa_already_on': { en: 'Two-step login is already on.', ko: '2단계 인증이 이미 켜져 있습니다.' },
  'web.error.mfa_not_on': { en: 'Two-step login is off.', ko: '2단계 인증이 꺼져 있습니다.' },
  'web.error.mfa_not_pending': { en: 'Start the setup again.', ko: '설정을 처음부터 다시 해 주세요.' },
  'web.error.mfa_resetup_required': { en: 'Set up two-step login again first.', ko: '2단계 인증을 먼저 다시 설정해 주세요.' },
  'web.error.must_change_password': { en: 'Change your password first.', ko: '비밀번호를 먼저 바꿔 주세요.' },
  'web.error.password_same': { en: 'The new password is the same as the current one.', ko: '새 비밀번호가 지금 비밀번호와 같습니다.' },
  'web.error.account_suspended': { en: 'This account is suspended.', ko: '이 계정은 정지되어 있습니다.' },
  'web.error.csrf': { en: 'The request was blocked. Reload the page.', ko: '요청이 막혔습니다. 페이지를 새로 고쳐 주세요.' },
  'web.error.invalid_params': { en: 'Check what you entered.', ko: '입력한 값을 확인해 주세요.' },
  'web.error.service_unavailable': { en: 'This is not available right now.', ko: '지금은 할 수 없습니다.' },
  'web.error.network': { en: 'Could not reach the server.', ko: '서버에 연결하지 못했습니다.' },
  'web.error.unknown': { en: 'Something went wrong. Try again.', ko: '문제가 생겼습니다. 다시 해 주세요.' },

  'account.rule.password_too_short': { en: 'Use at least {min} characters.', ko: '{min}자 이상으로 해 주세요.' },
  'account.rule.password_too_long': { en: 'That password is too long.', ko: '비밀번호가 너무 깁니다.' },
  'account.rule.password_same_as_username': {
    en: 'The password cannot be your username.',
    ko: '아이디를 비밀번호로 쓸 수 없습니다.'
  }
};
