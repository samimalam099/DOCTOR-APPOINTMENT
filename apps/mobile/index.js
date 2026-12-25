import { registerRootComponent } from 'expo';
import { NativeWindStyleSheet } from 'nativewind';
import App from './App';

NativeWindStyleSheet.setOutput({
  default: 'native',
  web: 'native',
});

registerRootComponent(App);
