const runSecurityTests = require('./security.test');
const runPaymentTests = require('./payment.test');
const runStockConcurrencyTests = require('./stock_concurrency.test');
const runCancellationTests = require('./cancellation.test');

async function main() {
  console.log('====================================================');
  console.log('🚀 GYMSUPPLI PRODUCTION READINESS VERIFICATION SUITE');
  console.log('====================================================\n');

  try {
    await runSecurityTests();
    await runPaymentTests();
    await runStockConcurrencyTests();
    await runCancellationTests();

    console.log('====================================================');
    console.log('🎉 ALL PRODUCTION READINESS TESTS PASSED PERFECTLY!');
    console.log('====================================================');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ VERIFICATION SUITE FAILED:', err);
    process.exit(1);
  }
}

main();
