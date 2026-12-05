#!/bin/sh
# See the 402 payment terms without paying.
curl -s -D - -o /dev/null https://api.easylifehub.net/trends/v1/trends | grep -i '^payment-required' | cut -d' ' -f2 | base64 -d; echo
