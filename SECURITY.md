# Security Policy

See [README's Security section](./README.md#security) for detailed description of internal security practices.

> The Cure53 audit covers the upstream `noble-hashes` code only. The Groestl implementation added by this fork is not covered by that audit.

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| >=1.8.0 | :white_check_mark: |
| <1.8.0  | :x:                |

## Reporting a Vulnerability

To report security issues in this fork, send an email to security@groestlcoin.org (not for support).

The following key may be used to communicate sensitive information to developers:

| Name         | Fingerprint                                       |
| ------------ | ------------------------------------------------- |
| Jackielove4u | 287A E4CA 1187 C68C 08B4 9CB2 D11B D4F3 3F1D B499 |

You can import the key by running:

```sh
gpg --keyserver hkps://keys.openpgp.org --recv-keys "287A E4CA 1187 C68C 08B4 9CB2 D11B D4F3 3F1D B499"
```

Ensure that you put quotes around fingerprints containing spaces. Please include
"Security vulnerability" in the email subject and avoid public disclosure until
the issue has been addressed.
