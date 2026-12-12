/**
 * @file Every visible string of guest-account-choice. Existing strings are copied word for word from web
 * `messages/<locale>/domains/flights.json` (`checkout.gate`) and `auth.json` (`auth.code`); new ones are marked NEW.
 */
const en = {
  bar: {
    label: 'Scenario',
    code: '1 · Code',
    choice: '2 · Choice',
    signing: '3 · Signing in',
    signed: '4 · Signed in',
    guest: '5 · As a guest',
    expired: '6 · Sign-in expired',
  },
  page: { title: 'Complete your booking', step: 'Step 1 of 4 · Passengers' },
  // Existing (checkout.gate / auth.code)
  codeTitle: 'Check your e-mail',
  codeText: 'Enter the code we sent to {email}.',
  codeLabel: 'Code',
  confirm: 'Confirm and continue',
  resend: 'Send a new code',
  back: 'Use another e-mail',
  guestBanner: 'You are booking as a guest with {email}.',
  signInInstead: 'Sign in instead',
  // NEW
  choiceTitle: 'This e-mail has a Goteav account',
  choiceText: 'Your code confirmed that {email} is yours. Continue with your account, or book as a guest.',
  noPassword: 'No password needed: the code you entered is enough.',
  perkTravellers: 'Your saved travellers fill in for you',
  perkTrips: 'The booking goes straight to your trips',
  perkPoints: 'You earn loyalty points on this booking',
  continueSignedIn: 'Continue signed in',
  continueGuest: 'Continue as a guest',
  guestNote: 'A booking made as a guest earns no loyalty points. Once paid, it still shows in your account.',
  signing: 'Signing you in…',
  signedBanner: 'You are signed in as {name}.',
  savedTravellers: 'Saved travellers',
  expiredTitle: 'We could not sign you in',
  expiredText: 'The sign-in from your code has expired. Continue as a guest, or sign in with your password.',
  signInPassword: 'Sign in with password',
  pickSignedIn: 'With my account',
  pickGuest: 'As a guest',
  pickContinue: 'Continue',
  recommended: 'Recommended',
};

const ar: typeof en = {
  bar: {
    label: 'الحالة',
    code: '١ · الرمز',
    choice: '٢ · الاختيار',
    signing: '٣ · جارٍ الدخول',
    signed: '٤ · بعد الدخول',
    guest: '٥ · كضيف',
    expired: '٦ · انتهت صلاحية الدخول',
  },
  page: { title: 'أكمل حجزك', step: 'الخطوة ١ من ٤ · المسافرون' },
  codeTitle: 'تحقّق من بريدك الإلكتروني',
  codeText: 'أدخل الرمز الذي أرسلناه إلى {email}.',
  codeLabel: 'الرمز',
  confirm: 'تأكيد ومتابعة',
  resend: 'أرسل رمزًا جديدًا',
  back: 'استخدم بريدًا آخر',
  guestBanner: 'تحجز كضيف بالبريد الإلكتروني {email}.',
  signInInstead: 'سجّل الدخول بدلًا من ذلك',
  choiceTitle: 'لهذا البريد حساب في جوتيف',
  choiceText: 'أكّد الرمز أن البريد {email} لك. تابع بحسابك، أو احجز كضيف.',
  noPassword: 'لا حاجة إلى كلمة مرور: الرمز الذي أدخلته يكفي.',
  perkTravellers: 'بيانات مسافريك المحفوظة تُملأ عنك',
  perkTrips: 'يذهب الحجز مباشرة إلى رحلاتك',
  perkPoints: 'تكسب نقاط ولاء على هذا الحجز',
  continueSignedIn: 'تابع بحسابك',
  continueGuest: 'تابع كضيف',
  guestNote: 'الحجز كضيف لا يكسب نقاط ولاء. وبعد الدفع يظهر في حسابك أيضًا.',
  signing: 'نُدخلك إلى حسابك…',
  signedBanner: 'سجّلت الدخول باسم {name}.',
  savedTravellers: 'المسافرون المحفوظون',
  expiredTitle: 'تعذّر إدخالك إلى حسابك',
  expiredText: 'انتهت صلاحية الدخول بالرمز. تابع كضيف، أو سجّل الدخول بكلمة المرور.',
  signInPassword: 'الدخول بكلمة المرور',
  pickSignedIn: 'بحسابي',
  pickGuest: 'كضيف',
  pickContinue: 'متابعة',
  recommended: 'موصى به',
};

export const messages = { en, ar };
export type Messages = typeof en;

export const SAMPLE = { email: 'jane.doe@example.com', name: 'Jane Doe', travellers: ['Jane Doe', 'Omar Doe'] };
