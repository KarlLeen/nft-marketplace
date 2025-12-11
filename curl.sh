curl --request POST \
  --url https://api.circle.com/v1/w3s/compliance/screening/addresses \
  --header 'Authorization: Bearer TEST_API_KEY:<KEY>' \
  --header 'Content-Type: application/json' \
  --data '
{
  "idempotencyKey": "1055b5be-233e-4414-90fd-202c2d0b0bfc",
  "address": "0x48BdeC91407aB63054eD27eeEd8eEb5EEA5300f9",
  "chain": "ETH-SEPOLIA"
}
'