import {
  AccountAddress,
  AccountAuthenticator,
  AccountAuthenticatorMultiKey,
  AccountAuthenticatorSingleKey,
  AnyPublicKey,
  AnyPublicKeyVariant,
  AnySignature,
  AptosConfig,
  ChainId,
  type Client,
  Deserializer,
  Ed25519PrivateKey,
  type Ed25519PublicKey,
  EntryFunction,
  generateSignedTransaction,
  generateSigningMessageForTransaction,
  MultiKey,
  MultiKeySignature,
  Network,
  PrivateKey,
  PrivateKeyVariants,
  RawTransaction,
  Serializer,
  SimpleTransaction,
  TransactionPayloadEntryFunction,
} from "@aptos-labs/ts-sdk";
import {
  MlDsa44PrivateKey,
  MlDsa44PublicKey,
  MlDsa44Signature,
} from "@aptos-labs/ts-sdk/ml-dsa-44";
import {
  SlhDsaSha2128sPrivateKey,
  type SlhDsaSha2128sPublicKey,
} from "@aptos-labs/ts-sdk/slh-dsa-sha2-128s";
import {
  AccountInfo,
  type AptosWallet,
  type NetworkInfo,
  UserResponseStatus,
} from "@aptos-labs/wallet-standard";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { type AdapterWallet, WalletCore, WalletReadyState } from "../src";

const mockedWallets: AptosWallet[] = [];

vi.mock("@aptos-labs/wallet-standard", async () => {
  const actual = await vi.importActual<
    typeof import("@aptos-labs/wallet-standard")
  >("@aptos-labs/wallet-standard");
  return {
    ...actual,
    getAptosWallets: vi.fn(() => ({
      aptosWallets: mockedWallets,
      on: vi.fn(() => () => {}),
    })),
    isWalletWithRequiredFeatureSet: vi.fn(() => true),
  };
});

vi.mock("../src/sdkWallets", () => ({
  getSDKWallets: vi.fn(() => []),
}));

let mockAptosClientOverride: Client | undefined;

vi.mock("../src/utils/helpers", async () => {
  const actual = await vi.importActual<typeof import("../src/utils/helpers")>(
    "../src/utils/helpers",
  );
  return {
    ...actual,
    getAptosConfig: vi.fn((networkInfo, dappConfig) => {
      const config = actual.getAptosConfig(networkInfo, dappConfig);
      if (mockAptosClientOverride) {
        return new AptosConfig({
          network: config.network,
          pluginSettings: {
            TRANSACTION_SUBMITTER: dappConfig?.transactionSubmitter,
          },
          client: mockAptosClientOverride,
        });
      }
      return config;
    }),
  };
});

const DEVNET_NETWORK: NetworkInfo = {
  name: Network.DEVNET,
  chainId: 165,
  url: "https://fullnode.devnet.aptoslabs.com/v1",
};

const FULL_MESSAGE =
  "APTOS\nmessage: Hello ML-DSA-44 Aptos\nnonce: mldsa44-nonce-123";

// Authoritative aptos-core test vector seed and derived SingleKey address
const VECTOR_SEED_HEX =
  "0x000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";
const VECTOR_EXPECTED_ADDRESS =
  "0x044c40b6eb07f92061b21e81ccad59af7431cc5c16f9d87cc4f4a38bf8831373";

function roundTripAccountInfo(info: AccountInfo): AccountInfo {
  const serializer = new Serializer();
  info.serialize(serializer);
  return AccountInfo.deserialize(new Deserializer(serializer.toUint8Array()));
}

function roundTripAuthenticator(
  authenticator: AccountAuthenticator,
): AccountAuthenticator {
  const serializer = new Serializer();
  authenticator.serialize(serializer);
  return AccountAuthenticator.deserialize(
    new Deserializer(serializer.toUint8Array()),
  );
}

function buildTestSimpleTransaction(sender: AccountAddress): SimpleTransaction {
  const payload = new TransactionPayloadEntryFunction(
    EntryFunction.build("0x1::aptos_account", "transfer", [], []),
  );
  const rawTransaction = new RawTransaction(
    sender,
    0n,
    payload,
    2000n,
    100n,
    BigInt(Math.floor(Date.now() / 1000) + 600),
    new ChainId(DEVNET_NETWORK.chainId),
  );
  return new SimpleTransaction(rawTransaction);
}

interface MlDsa44MockWalletOptions {
  name?: string;
  accountInfo: AccountInfo;
  network?: NetworkInfo;
  includeSignAndSubmit?: boolean;
  onAccountChangeTrigger?: { callback?: (account: AccountInfo) => void };
}

function createMlDsa44MockWallet(
  options: MlDsa44MockWalletOptions,
): AdapterWallet {
  const {
    name = "ML-DSA-44 Test Wallet",
    accountInfo,
    network = DEVNET_NETWORK,
    includeSignAndSubmit = true,
    onAccountChangeTrigger,
  } = options;

  const features: Record<string, any> = {
    "aptos:connect": {
      version: "1.0.0",
      connect: vi.fn(async () => ({
        status: UserResponseStatus.APPROVED,
        args: roundTripAccountInfo(accountInfo),
      })),
    },
    "aptos:disconnect": {
      version: "1.0.0",
      disconnect: vi.fn(async () => {}),
    },
    "aptos:account": {
      version: "1.0.0",
      account: vi.fn(async () => roundTripAccountInfo(accountInfo)),
    },
    "aptos:network": {
      version: "1.0.0",
      network: vi.fn(async () => network),
    },
    "aptos:signMessage": {
      version: "1.0.0",
      signMessage: vi.fn(),
    },
    "aptos:signTransaction": {
      version: "1.0.0",
      signTransaction: vi.fn(),
    },
    "aptos:onAccountChange": {
      version: "1.0.0",
      onAccountChange: vi.fn(async (cb: (account: AccountInfo) => void) => {
        if (onAccountChangeTrigger) {
          onAccountChangeTrigger.callback = cb;
        }
      }),
    },
    "aptos:onNetworkChange": {
      version: "1.0.0",
      onNetworkChange: vi.fn(async () => {}),
    },
    "aptos:changeNetwork": {
      version: "1.0.0",
      changeNetwork: vi.fn(),
    },
  };

  if (includeSignAndSubmit) {
    features["aptos:signAndSubmitTransaction"] = {
      version: "1.1.0",
      signAndSubmitTransaction: vi.fn(),
    };
  }

  return {
    name,
    icon: "data:image/svg+xml,<svg></svg>" as any,
    url: "https://ml-dsa-44-wallet.example.test",
    version: "1.0.0",
    chains: ["aptos:mainnet", "aptos:testnet", "aptos:devnet"],
    accounts: [accountInfo] as any,
    features: features as any,
    readyState: WalletReadyState.Installed,
    isAptosNativeWallet: true,
  } as AdapterWallet;
}

describe("WalletCore ML-DSA-44 (FIPS 204) support", () => {
  let mlDsaPrivateKey: MlDsa44PrivateKey;
  let mlDsaPublicKey: MlDsa44PublicKey;
  let mlDsaAnyPublicKey: AnyPublicKey;
  let mlDsaAccountInfo: AccountInfo;

  let otherMlDsaPrivateKey: MlDsa44PrivateKey;
  let otherMlDsaPublicKey: MlDsa44PublicKey;
  let otherMlDsaAccountInfo: AccountInfo;

  let edPrivateKey: Ed25519PrivateKey;
  let edPublicKey: Ed25519PublicKey;
  let mixedMultiKey: MultiKey;
  let mixedMultiKeyAccountInfo: AccountInfo;

  let slhPrivateKey: SlhDsaSha2128sPrivateKey;
  let slhPublicKey: SlhDsaSha2128sPublicKey;
  let pqMixedMultiKey: MultiKey;
  let pqMixedMultiKeyAccountInfo: AccountInfo;

  let validMlDsaMessageSig: AnySignature;
  let secondValidMlDsaMessageSig: AnySignature;
  let wrongKeyMlDsaMessageSig: AnySignature;
  let validEdMessageSig: AnySignature;
  let validSlhMessageSig: AnySignature;
  let validMultiKeyMessageSig: MultiKeySignature;
  let invalidMultiKeyMessageSig: MultiKeySignature;
  let validPqMultiKeyMessageSig: MultiKeySignature;
  let invalidPqMultiKeyMessageSig: MultiKeySignature;

  let mlDsaSimpleTxn: SimpleTransaction;
  let mlDsaTxnAuthenticator: AccountAuthenticatorSingleKey;
  let multiKeySimpleTxn: SimpleTransaction;
  let multiKeyTxnAuthenticator: AccountAuthenticatorMultiKey;

  beforeAll(() => {
    const aip80Key = PrivateKey.formatPrivateKey(
      VECTOR_SEED_HEX,
      PrivateKeyVariants.MlDsa44,
    );
    expect(aip80Key).toBe(`ml-dsa-44-priv-${VECTOR_SEED_HEX}`);

    mlDsaPrivateKey = new MlDsa44PrivateKey(aip80Key);
    mlDsaPublicKey = mlDsaPrivateKey.publicKey();
    mlDsaAnyPublicKey = new AnyPublicKey(mlDsaPublicKey);
    mlDsaAccountInfo = new AccountInfo({
      address: mlDsaAnyPublicKey.authKey().derivedAddress(),
      publicKey: mlDsaAnyPublicKey,
    });
    expect(
      mlDsaAccountInfo.address.equals(
        AccountAddress.from(VECTOR_EXPECTED_ADDRESS),
      ),
    ).toBe(true);

    otherMlDsaPrivateKey = MlDsa44PrivateKey.generate();
    otherMlDsaPublicKey = otherMlDsaPrivateKey.publicKey();
    const otherMlDsaAnyPk = new AnyPublicKey(otherMlDsaPublicKey);
    otherMlDsaAccountInfo = new AccountInfo({
      address: otherMlDsaAnyPk.authKey().derivedAddress(),
      publicKey: otherMlDsaAnyPk,
    });

    edPrivateKey = Ed25519PrivateKey.generate();
    edPublicKey = edPrivateKey.publicKey();
    mixedMultiKey = new MultiKey({
      publicKeys: [new AnyPublicKey(edPublicKey), mlDsaAnyPublicKey],
      signaturesRequired: 2,
    });
    mixedMultiKeyAccountInfo = new AccountInfo({
      address: mixedMultiKey.authKey().derivedAddress(),
      publicKey: mixedMultiKey,
    });

    slhPrivateKey = SlhDsaSha2128sPrivateKey.generate();
    slhPublicKey = slhPrivateKey.publicKey();
    pqMixedMultiKey = new MultiKey({
      publicKeys: [new AnyPublicKey(slhPublicKey), mlDsaAnyPublicKey],
      signaturesRequired: 2,
    });
    pqMixedMultiKeyAccountInfo = new AccountInfo({
      address: pqMixedMultiKey.authKey().derivedAddress(),
      publicKey: pqMixedMultiKey,
    });

    const messageBytes = new TextEncoder().encode(FULL_MESSAGE);
    validMlDsaMessageSig = new AnySignature(mlDsaPrivateKey.sign(messageBytes));
    secondValidMlDsaMessageSig = new AnySignature(
      mlDsaPrivateKey.sign(messageBytes),
    );
    wrongKeyMlDsaMessageSig = new AnySignature(
      otherMlDsaPrivateKey.sign(messageBytes),
    );
    validEdMessageSig = new AnySignature(edPrivateKey.sign(messageBytes));
    validSlhMessageSig = new AnySignature(slhPrivateKey.sign(messageBytes));

    const multiKeyBitmap = mixedMultiKey.createBitmap({ bits: [0, 1] });
    validMultiKeyMessageSig = new MultiKeySignature({
      signatures: [validEdMessageSig, validMlDsaMessageSig],
      bitmap: multiKeyBitmap,
    });
    invalidMultiKeyMessageSig = new MultiKeySignature({
      signatures: [validEdMessageSig, wrongKeyMlDsaMessageSig],
      bitmap: multiKeyBitmap,
    });

    const pqMultiKeyBitmap = pqMixedMultiKey.createBitmap({ bits: [0, 1] });
    validPqMultiKeyMessageSig = new MultiKeySignature({
      signatures: [validSlhMessageSig, validMlDsaMessageSig],
      bitmap: pqMultiKeyBitmap,
    });
    invalidPqMultiKeyMessageSig = new MultiKeySignature({
      signatures: [validSlhMessageSig, wrongKeyMlDsaMessageSig],
      bitmap: pqMultiKeyBitmap,
    });

    mlDsaSimpleTxn = buildTestSimpleTransaction(mlDsaAccountInfo.address);
    const mlDsaTxnSigningMsg =
      generateSigningMessageForTransaction(mlDsaSimpleTxn);
    mlDsaTxnAuthenticator = new AccountAuthenticatorSingleKey(
      mlDsaAnyPublicKey,
      new AnySignature(mlDsaPrivateKey.sign(mlDsaTxnSigningMsg)),
    );

    multiKeySimpleTxn = buildTestSimpleTransaction(
      mixedMultiKeyAccountInfo.address,
    );
    const multiKeyTxnSigningMsg =
      generateSigningMessageForTransaction(multiKeySimpleTxn);
    multiKeyTxnAuthenticator = new AccountAuthenticatorMultiKey(
      mixedMultiKey,
      new MultiKeySignature({
        signatures: [
          new AnySignature(edPrivateKey.sign(multiKeyTxnSigningMsg)),
          new AnySignature(mlDsaPrivateKey.sign(multiKeyTxnSigningMsg)),
        ],
        bitmap: multiKeyBitmap,
      }),
    );
  }, 60_000);

  beforeEach(() => {
    mockedWallets.length = 0;
    mockAptosClientOverride = undefined;
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe("connect and AccountInfo BCS round-trip", () => {
    it("connects with a SingleKey ML-DSA-44 AccountInfo after BCS round-trip", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      const connectHandler = vi.fn();
      walletCore.on("connect", connectHandler);

      await walletCore.connect(mockWallet.name);

      expect(walletCore.isConnected()).toBe(true);
      expect(walletCore.account).not.toBeNull();
      expect(walletCore.account?.address.equals(mlDsaAccountInfo.address)).toBe(
        true,
      );
      expect(walletCore.account?.publicKey).toBeInstanceOf(AnyPublicKey);

      const connectedPk = walletCore.account?.publicKey as AnyPublicKey;
      expect(connectedPk.variant).toBe(AnyPublicKeyVariant.MlDsa44);
      expect(connectedPk.publicKey).toBeInstanceOf(MlDsa44PublicKey);
      expect(
        (connectedPk.publicKey as MlDsa44PublicKey).toUint8Array(),
      ).toEqual(mlDsaPublicKey.toUint8Array());
      expect(
        (connectedPk.publicKey as MlDsa44PublicKey).toUint8Array().length,
      ).toBe(MlDsa44PublicKey.LENGTH);
      expect(connectHandler).toHaveBeenCalledOnce();
    });

    it("connects with a mixed Ed25519 + ML-DSA-44 MultiKey AccountInfo after BCS round-trip", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mixedMultiKeyAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      expect(walletCore.isConnected()).toBe(true);
      expect(
        walletCore.account?.address.equals(mixedMultiKeyAccountInfo.address),
      ).toBe(true);
      expect(walletCore.account?.publicKey).toBeInstanceOf(MultiKey);

      const connectedMultiKey = walletCore.account?.publicKey as MultiKey;
      expect(connectedMultiKey.signaturesRequired).toBe(2);
      expect(connectedMultiKey.publicKeys).toHaveLength(2);
      expect(connectedMultiKey.publicKeys[0].variant).toBe(
        AnyPublicKeyVariant.Ed25519,
      );
      expect(connectedMultiKey.publicKeys[1].variant).toBe(
        AnyPublicKeyVariant.MlDsa44,
      );
      expect(connectedMultiKey.publicKeys[1].publicKey).toBeInstanceOf(
        MlDsa44PublicKey,
      );
    });
  });

  describe("onAccountChange", () => {
    it("updates connected account and emits accountChange for ML-DSA-44 and mixed MultiKey accounts", async () => {
      const trigger: { callback?: (account: AccountInfo) => void } = {};
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
        onAccountChangeTrigger: trigger,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const accountChangeHandler = vi.fn();
      walletCore.on("accountChange", accountChangeHandler);
      await walletCore.onAccountChange();

      expect(trigger.callback).toBeDefined();

      // Switch to another ML-DSA-44 SingleKey account (BCS round-tripped)
      await trigger.callback?.(roundTripAccountInfo(otherMlDsaAccountInfo));
      expect(
        walletCore.account?.address.equals(otherMlDsaAccountInfo.address),
      ).toBe(true);
      expect(walletCore.account?.publicKey).toBeInstanceOf(AnyPublicKey);
      expect((walletCore.account?.publicKey as AnyPublicKey)?.variant).toBe(
        AnyPublicKeyVariant.MlDsa44,
      );
      expect(accountChangeHandler).toHaveBeenCalledTimes(1);

      // Switch to mixed Ed25519 + ML-DSA-44 MultiKey account (BCS round-tripped)
      await trigger.callback?.(roundTripAccountInfo(mixedMultiKeyAccountInfo));
      expect(
        walletCore.account?.address.equals(mixedMultiKeyAccountInfo.address),
      ).toBe(true);
      expect(walletCore.account?.publicKey).toBeInstanceOf(MultiKey);
      expect(accountChangeHandler).toHaveBeenCalledTimes(2);
    });
  });

  describe("signTransaction and signAndSubmitTransaction", () => {
    it("signs a raw transaction and returns a BCS-round-tripped ML-DSA-44 AccountAuthenticatorSingleKey", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signTransaction"].signTransaction,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: roundTripAuthenticator(mlDsaTxnAuthenticator),
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const result = await walletCore.signTransaction({
        transactionOrPayload: mlDsaSimpleTxn,
      });

      expect(result.authenticator).toBeInstanceOf(
        AccountAuthenticatorSingleKey,
      );
      const auth = result.authenticator as AccountAuthenticatorSingleKey;
      expect(auth.public_key.variant).toBe(AnyPublicKeyVariant.MlDsa44);
      expect(auth.public_key.publicKey).toBeInstanceOf(MlDsa44PublicKey);
      expect(auth.signature.signature).toBeInstanceOf(MlDsa44Signature);
      expect(result.rawTransaction).toEqual(
        mlDsaSimpleTxn.rawTransaction.bcsToBytes(),
      );

      // Verify ts-sdk generateSignedTransaction (which calls normalizeBundle -> BCS deserialize)
      const signedTxnBytes = generateSignedTransaction({
        transaction: mlDsaSimpleTxn,
        senderAuthenticator: result.authenticator,
      });
      expect(signedTxnBytes.length).toBeGreaterThan(
        MlDsa44PublicKey.LENGTH + MlDsa44Signature.LENGTH,
      );
    });

    it("signs a raw transaction with a mixed MultiKey AccountAuthenticatorMultiKey", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mixedMultiKeyAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signTransaction"].signTransaction,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: roundTripAuthenticator(multiKeyTxnAuthenticator),
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const result = await walletCore.signTransaction({
        transactionOrPayload: multiKeySimpleTxn,
      });

      expect(result.authenticator).toBeInstanceOf(AccountAuthenticatorMultiKey);
      const signedTxnBytes = generateSignedTransaction({
        transaction: multiKeySimpleTxn,
        senderAuthenticator: result.authenticator,
      });
      expect(signedTxnBytes.length).toBeGreaterThan(
        MlDsa44PublicKey.LENGTH + MlDsa44Signature.LENGTH,
      );
    });

    it("submits an ML-DSA-44 signed transaction via WalletCore.submitTransaction", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const customSubmitter = {
        submitTransaction: vi.fn(async (args) => {
          // Exercise real BCS normalization/serialization of the ML-DSA-44 authenticator
          const signedBytes = generateSignedTransaction({
            transaction: args.transaction,
            senderAuthenticator: args.senderAuthenticator,
          });
          expect(signedBytes.length).toBeGreaterThan(
            MlDsa44PublicKey.LENGTH + MlDsa44Signature.LENGTH,
          );
          return { hash: "0xmldsa441234" } as any;
        }),
      };

      const walletCore = new WalletCore(
        [],
        { network: Network.DEVNET, transactionSubmitter: customSubmitter },
        true,
      );
      await walletCore.connect(mockWallet.name);

      const response = await walletCore.submitTransaction({
        transaction: mlDsaSimpleTxn,
        senderAuthenticator: roundTripAuthenticator(mlDsaTxnAuthenticator),
      });

      expect(customSubmitter.submitTransaction).toHaveBeenCalledOnce();
      expect(response.hash).toBe("0xmldsa441234");
    });

    it("submits an ML-DSA-44 signed transaction via WalletCore.submitTransaction default fullnode path", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      mockedWallets.push(mockWallet);

      let postedBody: unknown;
      const mockProvider = vi.fn(async (options) => {
        postedBody = options.body;
        return {
          status: 202,
          statusText: "Accepted",
          data: { hash: "0xdefaultfullnodehash" },
          headers: {},
          config: options,
        };
      });
      mockAptosClientOverride = { provider: mockProvider };

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const response = await walletCore.submitTransaction({
        transaction: mlDsaSimpleTxn,
        senderAuthenticator: roundTripAuthenticator(mlDsaTxnAuthenticator),
      });

      expect(mockProvider).toHaveBeenCalledOnce();
      expect(postedBody).toBeInstanceOf(Uint8Array);
      expect((postedBody as Uint8Array).length).toBeGreaterThan(
        MlDsa44PublicKey.LENGTH + MlDsa44Signature.LENGTH,
      );
      expect(response.hash).toBe("0xdefaultfullnodehash");
    });

    it("signAndSubmitTransaction forwards through wallet feature for ML-DSA-44 accounts", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signAndSubmitTransaction"]!
          .signAndSubmitTransaction,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: { hash: "0xabc123" },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const result = await walletCore.signAndSubmitTransaction({
        data: {
          function: "0x1::aptos_account::transfer",
          functionArguments: [AccountAddress.ONE.toString(), 100],
        },
      });

      expect(result).toEqual({ hash: "0xabc123" });
    });
  });

  describe("signMessage and signMessageAndVerify", () => {
    it("signs a message and returns an ML-DSA-44 AnySignature", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: validMlDsaMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const output = await walletCore.signMessage({
        message: "Hello ML-DSA-44 Aptos",
        nonce: "mldsa44-nonce-123",
      });

      expect(output.fullMessage).toBe(FULL_MESSAGE);
      expect(output.signature).toBeInstanceOf(AnySignature);
      expect((output.signature as AnySignature).signature).toBeInstanceOf(
        MlDsa44Signature,
      );
      expect(
        (
          (output.signature as AnySignature).signature as MlDsa44Signature
        ).toUint8Array().length,
      ).toBe(MlDsa44Signature.LENGTH);
    });

    it("verifies distinct hedged ML-DSA-44 AnySignature values via signMessageAndVerify", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(mockWallet.features["aptos:signMessage"].signMessage)
        .mockResolvedValueOnce({
          status: UserResponseStatus.APPROVED,
          args: {
            fullMessage: FULL_MESSAGE,
            message: "Hello ML-DSA-44 Aptos",
            nonce: "mldsa44-nonce-123",
            prefix: "APTOS",
            signature: validMlDsaMessageSig,
          },
        })
        .mockResolvedValueOnce({
          status: UserResponseStatus.APPROVED,
          args: {
            fullMessage: FULL_MESSAGE,
            message: "Hello ML-DSA-44 Aptos",
            nonce: "mldsa44-nonce-123",
            prefix: "APTOS",
            signature: secondValidMlDsaMessageSig,
          },
        });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      expect(validMlDsaMessageSig.signature.toUint8Array()).not.toEqual(
        secondValidMlDsaMessageSig.signature.toUint8Array(),
      );

      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).toBe(true);
      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).toBe(true);
    });

    it("returns false for an ML-DSA-44 signature from a different key", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: wrongKeyMlDsaMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const isValid = await walletCore.signMessageAndVerify({
        message: "Hello ML-DSA-44 Aptos",
        nonce: "mldsa44-nonce-123",
      });

      expect(isValid).toBe(false);
    });

    it("returns false for an ML-DSA-44 signature when fullMessage is tampered", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: `${FULL_MESSAGE} (tampered)`,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: validMlDsaMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const isValid = await walletCore.signMessageAndVerify({
        message: "Hello ML-DSA-44 Aptos",
        nonce: "mldsa44-nonce-123",
      });

      expect(isValid).toBe(false);
    });

    it("rejects for mismatched inner signature schemes against an ML-DSA-44 AnyPublicKey", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(mockWallet.features["aptos:signMessage"].signMessage)
        .mockResolvedValueOnce({
          status: UserResponseStatus.APPROVED,
          args: {
            fullMessage: FULL_MESSAGE,
            message: "Hello ML-DSA-44 Aptos",
            nonce: "mldsa44-nonce-123",
            prefix: "APTOS",
            signature: validEdMessageSig,
          },
        })
        .mockResolvedValueOnce({
          status: UserResponseStatus.APPROVED,
          args: {
            fullMessage: FULL_MESSAGE,
            message: "Hello ML-DSA-44 Aptos",
            nonce: "mldsa44-nonce-123",
            prefix: "APTOS",
            signature: validSlhMessageSig,
          },
        });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      await expect(
        walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).rejects.toThrow(
        /Signature variant 0 cannot be verified by a public key of variant 6/,
      );
      await expect(
        walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).rejects.toThrow(
        /Signature variant 4 cannot be verified by a public key of variant 6/,
      );
    });

    it("rejects when wallet returns a bare MlDsa44Signature instead of AnySignature", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mlDsaAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: validMlDsaMessageSig.signature,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      await expect(
        walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).rejects.toThrow(/AnySignature/);
    });

    it("verifies valid and invalid mixed Ed25519 + ML-DSA-44 MultiKey signatures via signMessageAndVerify", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: mixedMultiKeyAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValueOnce({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: validMultiKeyMessageSig,
        },
      });
      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).toBe(true);

      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValueOnce({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: invalidMultiKeyMessageSig,
        },
      });
      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).toBe(false);
    });

    it("verifies valid and invalid mixed SLH-DSA-SHA2-128s + ML-DSA-44 MultiKey signatures via signMessageAndVerify", async () => {
      const mockWallet = createMlDsa44MockWallet({
        accountInfo: pqMixedMultiKeyAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValueOnce({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: validPqMultiKeyMessageSig,
        },
      });
      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).toBe(true);

      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValueOnce({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
          prefix: "APTOS",
          signature: invalidPqMultiKeyMessageSig,
        },
      });
      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello ML-DSA-44 Aptos",
          nonce: "mldsa44-nonce-123",
        }),
      ).toBe(false);
    });
  });
});
