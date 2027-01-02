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
  'action.leave': { en: 'Delete account', ko: '탈퇴' },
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

  'leave.title': { en: 'Delete account', ko: '탈퇴' },
  'leave.when': {
    en: 'We delete your account {days} days after you ask. If you ask today, it is deleted on {date}. Until then you can cancel here.',
    ko: '신청하고 {days}일이 지나면 계정을 지웁니다. 오늘 신청하면 {date}에 지웁니다. 그 전에는 이 화면에서 취소할 수 있습니다.'
  },
  'leave.meanwhile': {
    en: 'You are logged out of the game and your other devices when you ask. You cannot use the game or the market until the account is deleted.',
    ko: '신청하면 게임과 다른 기기에서 로그아웃됩니다. 지울 때까지 게임과 경매장을 쓸 수 없습니다.'
  },
  'leave.market': {
    en: 'Items you have on the market: {listings}. Bids you are leading: {bids}. Items with no bids are taken down when you ask. Auctions with bids run until they end.',
    ko: '경매장에 올린 물건이 {listings}개, 걸어 둔 입찰이 {bids}개 있습니다. 입찰이 없는 물건은 신청할 때 내립니다. 입찰이 있는 경매는 끝날 때까지 이어집니다.'
  },
  'leave.gone.title': { en: 'What we delete', ko: '지우는 것' },
  'leave.gone.1': { en: 'Username, password, email and two-step login details', ko: '아이디, 비밀번호, 이메일, 2단계 인증 정보' },
  'leave.gone.2': {
    en: 'Your character, belongings, cosmetics, wallet balance and market items you have not collected',
    ko: '캐릭터, 소지품, 치장, 지갑의 재화, 경매장에서 받지 않은 물건'
  },
  'leave.gone.3': { en: 'Once deleted, these cannot be brought back.', ko: '지운 뒤에는 되돌릴 수 없습니다.' },
  'leave.kept.title': { en: 'What we keep', ko: '남는 것' },
  'leave.kept.username': {
    en: 'Your username: kept only as a scrambled value, so no one else can take it.',
    ko: '아이디: 다른 사람이 쓰지 못하게, 알아볼 수 없는 값으로 바꿔 남깁니다.'
  },
  'leave.kept.trades': {
    en: 'Market trades with other players: kept, with your account shown only as “deleted account”.',
    ko: '다른 사람과 한 경매 거래: 거래한 계정을 “탈퇴한 계정”으로 바꿔서 남깁니다.'
  },
  'leave.kept.logs': {
    en: 'Play records, chat and whispers: during development they stay with no time limit. After the official opening we delete them after 100 days.',
    ko: '플레이 기록, 채팅, 귓속말: 개발 중인 지금은 기한 없이 남습니다. 정식으로 연 뒤에는 100일이 지나면 지웁니다.'
  },
  'leave.kept.consent': {
    en: 'A record that you agreed to the Privacy Policy, if you did: during development it stays with no time limit. After the official opening we delete it 100 days after your account is deleted.',
    ko: '개인정보 보관 약관에 동의한 기록(동의한 경우): 개발 중인 지금은 기한 없이 남습니다. 정식으로 연 뒤에는 계정을 지운 날부터 100일이 지나면 지웁니다.'
  },
  'leave.kept.login': {
    en: 'Website login records, including IP addresses: deleted after 100 days, or after one year if the account was an admin.',
    ko: '웹사이트 로그인 기록(접속 주소 포함): 100일이 지나면 지웁니다. 관리자였던 계정의 것은 1년입니다.'
  },
  'leave.kept.copies': {
    en: 'Database copies: those made just before deletion go after 30 days, others after 100 days. The most recent copies may stay longer.',
    ko: '데이터베이스 사본: 지우기 직전에 만든 것은 30일, 그 밖의 것은 100일이 지나면 지웁니다. 가장 최근의 사본은 더 오래 남을 수 있습니다.'
  },
  'leave.kept.names': {
    en: 'Your username or character name may remain in other players\' records and in records of admin actions.',
    ko: '다른 사람의 기록과 관리자가 한 일의 기록에는 아이디나 캐릭터 이름이 남을 수 있습니다.'
  },
  'leave.kept.link': {
    en: 'While these records remain, a trade could still be traced back to you by comparing them.',
    ko: '이 기록들이 남아 있는 동안은 서로 맞대어 보면 누구의 거래인지 알 수 있습니다.'
  },
  'leave.submit': { en: 'Request deletion', ko: '탈퇴 신청' },

  'leaving.title': { en: 'Account deletion requested', ko: '탈퇴를 신청했습니다' },
  'leaving.when': {
    en: 'We will delete this account on {date}. Until then you can cancel here.',
    ko: '{date}에 이 계정을 지웁니다. 그 전에는 여기서 취소할 수 있습니다.'
  },
  'leaving.late': {
    en: 'Deletion is running late. We try again every day until it is done. You can still cancel.',
    ko: '지우는 일이 늦어지고 있습니다. 끝날 때까지 날마다 다시 합니다. 지금도 취소할 수 있습니다.'
  },
  'leaving.meanwhile': {
    en: 'You cannot use the game or the market for now. If you cancel, you can use them again right away.',
    ko: '지금은 게임과 경매장을 쓸 수 없습니다. 취소하면 바로 다시 쓸 수 있습니다.'
  },
  'leaving.after': {
    en: 'After that, you cannot log in with this username. We do not send a separate notice.',
    ko: '지운 뒤에는 이 아이디로 로그인할 수 없습니다. 지웠다는 것을 따로 알려 드리지 않습니다.'
  },
  'leaving.cancel': { en: 'Cancel deletion', ko: '탈퇴 취소' },
  'leaving.cancelled': { en: 'Deletion cancelled.', ko: '탈퇴를 취소했습니다.' },
  'leaving.cancelled_items': {
    en: 'Deletion cancelled. Items taken down from the market are in your market claim box.',
    ko: '탈퇴를 취소했습니다. 내린 경매 물건은 경매장의 수령함에 있습니다.'
  },

  'web.error.leave_admin': {
    en: 'An admin account cannot be deleted here. Ask another admin to remove your admin rights, then try again.',
    ko: '관리자 계정은 여기서 탈퇴할 수 없습니다. 다른 관리자에게 권한을 거두어 달라고 한 뒤 다시 신청해 주세요.'
  },
  'web.error.leave_orders': {
    en: 'An account with real payments cannot be deleted here yet. Please write to us on Discord.',
    ko: '돈을 낸 기록이 있는 계정은 아직 여기서 지울 수 없습니다. 디스코드로 알려 주세요.'
  },
  'web.error.leave_wrong': { en: 'Wrong password or code.', ko: '비밀번호나 코드가 맞지 않습니다.' },
  'web.error.leave_busy': {
    en: 'We could not take your request just now. Nothing has changed. Please try again shortly.',
    ko: '지금은 신청을 받지 못했습니다. 바뀐 것은 없습니다. 잠시 뒤에 다시 해 주세요.'
  },
  'web.error.account_leaving': { en: 'This account is waiting to be deleted.', ko: '탈퇴를 신청한 계정입니다.' },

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
