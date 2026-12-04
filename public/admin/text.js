/*
 * 관리 화면 문구(영어·한국어). 키는 index.html 의 data-i18n 과 *.js 의 Admin.text() 가 쓴다.
 */

'use strict';

window.ADMIN_TEXT = {
  'title': { en: 'Admin', ko: '관리' },
  'nav.back': { en: '← The Karnas Chronicles', ko: '← 카르나스 연대기' },
  'loading': { en: 'Loading…', ko: '불러오는 중…' },
  'empty': { en: 'Nothing to show.', ko: '보일 것이 없습니다.' },
  'done': { en: 'Done.', ko: '처리했습니다.' },
  'later': { en: '(arrives with the wallet / market)', ko: '(지갑·경매장과 함께 나옵니다)' },
  'presence.unconfirmed': {
    en: '(The game server did not answer the online check, so this went ahead as if the player were offline. The audit log notes it.)',
    ko: '(게임 서버가 접속 확인에 답하지 않아 접속 중이 아닌 것으로 보고 진행했습니다. 감사 기록에 남습니다.)'
  },
  'pending.game': { en: 'Sending to the game server…', ko: '게임 서버에 보내는 중…' },

  'tab.dashboard': { en: 'Dashboard', ko: '대시보드' },
  'tab.accounts': { en: 'Accounts', ko: '계정' },
  'tab.world': { en: 'World', ko: '월드' },
  'tab.map': { en: 'Map', ko: '맵' },
  'tab.actions': { en: 'Actions', ko: '액션' },
  'tab.audit': { en: 'Audit', ko: '감사' },

  'denied.title': { en: 'Administrator sign-in needed', ko: '관리자 로그인이 필요합니다' },
  'denied.note': {
    en: 'Log in on the account page with your password and authenticator code, then come back. The admin area asks for the code again after 15 minutes without use.',
    ko: '계정 페이지에서 비밀번호와 인증 앱 코드로 로그인한 뒤 돌아오십시오. 관리 화면을 15분 쓰지 않으면 코드를 다시 받습니다.'
  },
  'denied.login': { en: 'Go to account page', ko: '계정 페이지로' },

  'dashboard.title': { en: 'Dashboard', ko: '대시보드' },
  'dashboard.stats': { en: 'Game server', ko: '게임 서버' },
  'dashboard.load_stats': { en: 'Load server stats', ko: '서버 통계 불러오기' },
  'dashboard.engine': { en: 'Engine', ko: '엔진' },
  'dashboard.online': { en: 'Online players', ko: '접속 중' },
  'dashboard.recent': { en: 'Recent admin actions', ko: '최근 관리 작업' },
  'dashboard.later': {
    en: 'Wallet, market and settings screens arrive with the wallet and auction-house features.',
    ko: '지갑·경매·설정 화면은 지갑과 경매장 기능이 들어오면 붙습니다.'
  },
  'count.players': { en: 'Accounts', ko: '계정' },
  'count.rooms': { en: 'Rooms', ko: '방' },
  'count.monsters': { en: 'Monsters', ko: '몬스터' },
  'count.objects': { en: 'Objects', ko: '오브젝트' },
  'count.sanctioned': { en: 'Sanctioned accounts', ko: '제재 중인 계정' },

  'accounts.title': { en: 'Accounts', ko: '계정' },
  'accounts.search': { en: 'Search', ko: '찾기' },
  'accounts.search_hint': { en: 'username, display name or id', ko: '아이디, 표시 이름 또는 id' },
  'accounts.create': { en: 'Create account', ko: '계정 만들기' },
  'accounts.create_submit': { en: 'Create', ko: '만들기' },
  'accounts.created': { en: 'Account created.', ko: '계정을 만들었습니다.' },
  'accounts.reason': { en: 'Reason (kept in the audit log):', ko: '사유(감사 기록에 남습니다):' },
  'accounts.reason_identity': {
    en: 'How did you confirm the owner? (kept in the audit log)',
    ko: '본인 확인 근거를 적으십시오(감사 기록에 남습니다):'
  },
  'accounts.days': { en: 'Days (empty = no end):', ko: '기간(일, 비우면 무기한):' },
  'accounts.temp_password': { en: 'Temporary password', ko: '임시 비밀번호' },
  'accounts.temp_shown': {
    en: 'Temporary password: {value} — shown only now. The player must change it at next login.',
    ko: '임시 비밀번호: {value} — 지금만 보입니다. 다음 로그인 때 바꿔야 합니다.'
  },
  'accounts.mfa_reset': { en: 'Reset 2-step', ko: '2단계 인증 재설정' },
  'accounts.suspend': { en: 'Suspend', ko: '정지' },
  'accounts.market_halt': { en: 'Halt market', ko: '경매 거래 중단' },
  'accounts.lift': { en: 'Lift sanction', ko: '제재 해제' },
  'accounts.admin_on': { en: 'Make admin', ko: '관리자 지정' },
  'accounts.admin_off': { en: 'Remove admin', ko: '관리자 해제' },
  'accounts.test_on': { en: 'Mark as test', ko: '시험 계정 표시' },
  'accounts.test_off': { en: 'Unmark test', ko: '시험 표시 해제' },
  'accounts.kick': { en: 'Kick', ko: '강제 종료' },
  'accounts.display_name': { en: 'Change display name', ko: '표시 이름 바꾸기' },
  'accounts.new_display_name': { en: 'New display name:', ko: '새 표시 이름:' },
  'accounts.delete': { en: 'Delete test account', ko: '시험 계정 삭제' },
  'accounts.delete_confirm': {
    en: 'Delete {name} and all its rows permanently?',
    ko: '{name} 계정과 딸린 행을 완전히 지울까요?'
  },
  'accounts.deleted': { en: 'Account deleted.', ko: '계정을 지웠습니다.' },
  'accounts.sanctions': { en: 'Sanctions', ko: '제재' },
  'accounts.inventory': { en: 'Inventory', ko: '인벤토리' },
  'accounts.security_events': { en: 'Security events', ko: '보안 이벤트' },
  'accounts.audit': { en: 'Admin actions on this account', ko: '이 계정에 대한 관리 작업' },

  'field.username': { en: 'Username', ko: '아이디' },
  'field.password': { en: 'Password', ko: '비밀번호' },
  'field.email': { en: 'Email (optional)', ko: '이메일(선택)' },
  'field.id': { en: 'Id', ko: 'id' },
  'field.created': { en: 'Joined', ko: '가입' },
  'field.last_login': { en: 'Last login', ko: '마지막 접속' },
  'field.admin': { en: 'Admin', ko: '관리자' },
  'field.mfa': { en: '2-step', ko: '2단계 인증' },
  'field.locked': { en: 'Locked until', ko: '잠금' },
  'field.must_change': { en: 'Must change password', ko: '비밀번호 변경 필요' },
  'field.test': { en: 'Test account', ko: '시험 계정' },
  'field.position': { en: 'Last position', ko: '마지막 위치' },
  'field.wallet': { en: 'Wallet', ko: '지갑' },
  'field.market': { en: 'Market', ko: '경매' },

  'world.title': { en: 'World', ko: '월드' },
  'world.filter_hint': { en: 'filter JSON, e.g. {"x": 0}', ko: '필터 JSON, 예 {"x": 0}' },
  'world.sort_hint': { en: 'sort column', ko: '정렬 컬럼' },
  'world.apply': { en: 'Apply', ko: '적용' },
  'world.new': { en: 'New row', ko: '새 행' },
  'world.edit': { en: 'Edit', ko: '수정' },
  'world.save': { en: 'Save', ko: '저장' },
  'world.delete': { en: 'Delete', ko: '삭제' },
  'world.delete_confirm': { en: 'Delete this {name} row?', ko: '이 {name} 행을 지울까요?' },
  'world.saved': { en: 'Saved. Players in that room see the change.', ko: '저장했습니다. 그 방의 플레이어 화면에 반영됩니다.' },
  'world.deleted': { en: 'Deleted.', ko: '지웠습니다.' },
  'world.no_change': { en: 'Nothing changed.', ko: '바뀐 값이 없습니다.' },
  'world.bad_json': { en: '{column}: not valid JSON.', ko: '{column}: JSON 구문이 틀렸습니다.' },
  'world.page': { en: 'Page {page} / {pages} ({total} rows)', ko: '{page} / {pages} 쪽 ({total}행)' },

  'map.title': { en: 'World map', ko: '월드 맵' },
  'map.refresh': { en: 'Refresh', ko: '새로고침' },
  'map.auto': { en: 'Auto refresh (15 s)', ko: '자동 갱신(15초)' },
  'map.legend': { en: 'P player · M monster · I item · north is up', ko: 'P 플레이어 · M 몬스터 · I 아이템 · 북쪽이 위' },
  'map.blocked': { en: 'blocked exits', ko: '막힌 출구' },
  'map.counts': { en: 'players {p}, monsters {m}, items {i}', ko: '플레이어 {p}, 몬스터 {m}, 아이템 {i}' },
  'map.far': { en: 'Rooms outside the drawn area ({n})', ko: '격자 밖의 먼 방({n})' },
  'map.room_info': { en: 'Live room info', ko: '실시간 방 정보' },

  'actions.title': { en: 'Live actions', ko: '실시간 액션' },
  'actions.action': { en: 'Action', ko: '액션' },
  'actions.run': { en: 'Run', ko: '실행' },
  'actions.ok': { en: 'Action done.', ko: '액션을 실행했습니다.' },
  'actions.bad_param': { en: '{name}: wrong value.', ko: '{name}: 값이 틀렸습니다.' },

  'audit.title': { en: 'Audit log', ko: '감사 기록' },
  'audit.actor': { en: 'admin', ko: '관리자' },
  'audit.op': { en: 'operation prefix', ko: '작업(앞부분)' },
  'audit.target': { en: 'target id', ko: '대상 id' },
  'audit.search': { en: 'Search', ko: '찾기' },
  'audit.verify': { en: 'Verify chain', ko: '사슬 검사' },
  'audit.chain_ok': { en: 'Hash chain intact ({n} rows).', ko: '해시 사슬 정상({n}행).' },
  'audit.chain_broken': { en: 'Hash chain broken at row {id}.', ko: '해시 사슬이 {id}번 행에서 깨졌습니다.' },

  'error.SESSION_EXPIRED': { en: 'Please log in again.', ko: '다시 로그인하십시오.' },
  'error.MFA_REQUIRED': { en: 'Enter your authenticator code again.', ko: '인증 앱 코드를 다시 넣으십시오.' },
  'error.NOT_FOUND': { en: 'Not found.', ko: '찾을 수 없습니다.' },
  'error.INVALID_PARAMS': { en: 'Invalid request.', ko: '요청 값이 틀렸습니다.' },
  'error.VALIDATION_FAILED': { en: 'Value rejected.', ko: '값이 거절됐습니다.' },
  'error.REASON_REQUIRED': { en: 'A reason is required.', ko: '사유가 필요합니다.' },
  'error.REFERENCED': { en: 'Other rows refer to this row. See the list below.', ko: '다른 행이 이 행을 가리킵니다. 아래 목록을 보십시오.' },
  'error.USERNAME_TAKEN': { en: 'That username is taken.', ko: '이미 있는 아이디입니다.' },
  'error.LAST_ADMIN': { en: 'The last administrator cannot be removed.', ko: '마지막 관리자는 해제할 수 없습니다.' },
  'error.PLAYER_ONLINE': { en: 'The player is online. Kick first.', ko: '접속 중입니다. 먼저 강제 종료하십시오.' },
  'error.PLAYER_NOT_ONLINE': { en: 'The player is not online.', ko: '접속 중이 아닙니다.' },
  'error.HAS_FINANCIAL_RECORDS': { en: 'The account has payment or trade records.', ko: '결제나 거래 기록이 있어 지울 수 없습니다.' },
  'error.NOT_APPLICABLE': { en: 'Not allowed for this target.', ko: '이 대상에는 할 수 없습니다.' },
  'error.WRONG_STATE': { en: 'Already done.', ko: '이미 처리됐습니다.' },
  'error.GAME_UNAVAILABLE': {
    en: 'The game server did not answer in 10 s. Check that it is running.',
    ko: '게임 서버가 10초 안에 답하지 않았습니다. 게임 서버가 떠 있는지 확인하십시오.'
  },
  'error.RATE_LIMITED': { en: 'Too many requests. Wait a moment.', ko: '요청이 너무 많습니다. 잠시 뒤에 하십시오.' },
  'error.CSRF': { en: 'Request blocked. Reload the page.', ko: '요청이 막혔습니다. 페이지를 새로 여십시오.' },
  'error.NETWORK': { en: 'Cannot reach the server.', ko: '서버에 닿지 않습니다.' }
};
