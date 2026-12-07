import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPageviewPayload,
  resolveAnalyticsEndpoint,
  sanitizeAnalyticsPath,
  trackCookielessEvent,
} from './pcAnalytics';
import { BRAND_CONFIG } from '../config/brand';

describe('pcAnalytics cookieless beacon (autospec)', () => {
  test('redacts emails and 13-digit SA IDs and strips query strings', () => {
    assert.equal(
      sanitizeAnalyticsPath('/vin/driver@example.co.za/8905055009081?trim=comp#tco'),
      '/vin/[redacted]/[redacted]',
    );
  });

  test('builds PageviewSendRequest payload aligned with BRAND_CONFIG', () => {
    assert.deepEqual(
      buildPageviewPayload(BRAND_CONFIG.analyticsWebsiteId, 'pageview', '/finance', BRAND_CONFIG.domain, null),
      {
        website_id: BRAND_CONFIG.analyticsWebsiteId,
        url: '/finance',
        hostname: BRAND_CONFIG.domain,
        event_name: 'pageview',
        referrer: null,
        revenue_zar_cents: 0,
      },
    );
  });

  test('resolves empty endpoint by default and emits zero network calls', () => {
    assert.equal(resolveAnalyticsEndpoint(), '');
    assert.equal(trackCookielessEvent(BRAND_CONFIG.analyticsWebsiteId, 'pageview'), false);
  });
});
