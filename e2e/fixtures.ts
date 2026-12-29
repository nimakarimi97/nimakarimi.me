import { test as base } from '@playwright/test'

export { expect } from '@playwright/test'

// Third-party embeds (e.g. the Cal.com iframe) delay the page load event by seconds and make tests depend on the network.
// Page-level routes registered in individual tests take precedence over this context-level stub.
export const test = base.extend<{ stubThirdParty: void }>({
  stubThirdParty: [async ({ context }, use) => {
    await context.route(url => !['localhost', '127.0.0.1'].includes(url.hostname), route => route.fulfill({ status: 200, body: '' }))
    await use()
  }, { auto: true }],
})
