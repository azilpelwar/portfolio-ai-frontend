import 'csstype';

declare module 'csstype' {
  interface Properties {
    textWrap?: 'wrap' | 'nowrap' | 'balance' | 'pretty' | 'stable';
  }
}
