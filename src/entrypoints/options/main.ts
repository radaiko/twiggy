import { browser } from 'wxt/browser';
import { mountOptionsPage } from '../../ui/options-page';
import type { OptionsApi } from '../../ui/options-page';

void mountOptionsPage(document, browser as unknown as OptionsApi);
