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
  RawTransaction,
  Serializer,
  SimpleTransaction,
  TransactionPayloadEntryFunction,
} from "@aptos-labs/ts-sdk";
import {
  SlhDsaSha2128sPrivateKey,
  SlhDsaSha2128sPublicKey,
  SlhDsaSha2128sSignature,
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
  "APTOS\nmessage: Hello post-quantum Aptos\nnonce: pq-nonce-123";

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

interface SlhDsaMockWalletOptions {
  name?: string;
  accountInfo: AccountInfo;
  network?: NetworkInfo;
  includeSignAndSubmit?: boolean;
  onAccountChangeTrigger?: { callback?: (account: AccountInfo) => void };
}

function createSlhDsaMockWallet(
  options: SlhDsaMockWalletOptions,
): AdapterWallet {
  const {
    name = "SLH-DSA Test Wallet",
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
    url: "https://slh-dsa-wallet.example.test",
    version: "1.0.0",
    chains: ["aptos:mainnet", "aptos:testnet", "aptos:devnet"],
    accounts: [accountInfo] as any,
    features: features as any,
    readyState: WalletReadyState.Installed,
    isAptosNativeWallet: true,
  } as AdapterWallet;
}

describe("WalletCore SLH-DSA-SHA2-128s support", () => {
  let slhPrivateKey: SlhDsaSha2128sPrivateKey;
  let slhPublicKey: SlhDsaSha2128sPublicKey;
  let slhAnyPublicKey: AnyPublicKey;
  let slhAccountInfo: AccountInfo;

  let otherSlhPrivateKey: SlhDsaSha2128sPrivateKey;
  let otherSlhPublicKey: SlhDsaSha2128sPublicKey;
  let otherSlhAccountInfo: AccountInfo;

  let edPrivateKey: Ed25519PrivateKey;
  let edPublicKey: Ed25519PublicKey;
  let mixedMultiKey: MultiKey;
  let mixedMultiKeyAccountInfo: AccountInfo;

  let validSlhMessageSig: AnySignature;
  let wrongKeySlhMessageSig: AnySignature;
  let validEdMessageSig: AnySignature;
  let validMultiKeyMessageSig: MultiKeySignature;
  let invalidMultiKeyMessageSig: MultiKeySignature;

  let slhSimpleTxn: SimpleTransaction;
  let slhTxnAuthenticator: AccountAuthenticatorSingleKey;
  let multiKeySimpleTxn: SimpleTransaction;
  let multiKeyTxnAuthenticator: AccountAuthenticatorMultiKey;

  beforeAll(() => {
    slhPrivateKey = SlhDsaSha2128sPrivateKey.generate();
    slhPublicKey = slhPrivateKey.publicKey();
    slhAnyPublicKey = new AnyPublicKey(slhPublicKey);
    slhAccountInfo = new AccountInfo({
      address: slhAnyPublicKey.authKey().derivedAddress(),
      publicKey: slhAnyPublicKey,
    });

    otherSlhPrivateKey = SlhDsaSha2128sPrivateKey.generate();
    otherSlhPublicKey = otherSlhPrivateKey.publicKey();
    const otherSlhAnyPk = new AnyPublicKey(otherSlhPublicKey);
    otherSlhAccountInfo = new AccountInfo({
      address: otherSlhAnyPk.authKey().derivedAddress(),
      publicKey: otherSlhAnyPk,
    });

    edPrivateKey = Ed25519PrivateKey.generate();
    edPublicKey = edPrivateKey.publicKey();
    mixedMultiKey = new MultiKey({
      publicKeys: [new AnyPublicKey(edPublicKey), slhAnyPublicKey],
      signaturesRequired: 2,
    });
    mixedMultiKeyAccountInfo = new AccountInfo({
      address: mixedMultiKey.authKey().derivedAddress(),
      publicKey: mixedMultiKey,
    });

    const messageBytes = new TextEncoder().encode(FULL_MESSAGE);
    validSlhMessageSig = new AnySignature(slhPrivateKey.sign(messageBytes));
    wrongKeySlhMessageSig = new AnySignature(
      otherSlhPrivateKey.sign(messageBytes),
    );
    validEdMessageSig = new AnySignature(edPrivateKey.sign(messageBytes));

    const multiKeyBitmap = mixedMultiKey.createBitmap({ bits: [0, 1] });
    validMultiKeyMessageSig = new MultiKeySignature({
      signatures: [validEdMessageSig, validSlhMessageSig],
      bitmap: multiKeyBitmap,
    });
    invalidMultiKeyMessageSig = new MultiKeySignature({
      signatures: [validEdMessageSig, wrongKeySlhMessageSig],
      bitmap: multiKeyBitmap,
    });

    slhSimpleTxn = buildTestSimpleTransaction(slhAccountInfo.address);
    const slhTxnSigningMsg = generateSigningMessageForTransaction(slhSimpleTxn);
    slhTxnAuthenticator = new AccountAuthenticatorSingleKey(
      slhAnyPublicKey,
      new AnySignature(slhPrivateKey.sign(slhTxnSigningMsg)),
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
          new AnySignature(slhPrivateKey.sign(multiKeyTxnSigningMsg)),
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
    it("connects with a SingleKey SLH-DSA-SHA2-128s AccountInfo after BCS round-trip", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      const connectHandler = vi.fn();
      walletCore.on("connect", connectHandler);

      await walletCore.connect(mockWallet.name);

      expect(walletCore.isConnected()).toBe(true);
      expect(walletCore.account).not.toBeNull();
      expect(walletCore.account?.address.equals(slhAccountInfo.address)).toBe(
        true,
      );
      expect(walletCore.account?.publicKey).toBeInstanceOf(AnyPublicKey);

      const connectedPk = walletCore.account?.publicKey as AnyPublicKey;
      expect(connectedPk.variant).toBe(AnyPublicKeyVariant.SlhDsaSha2_128s);
      expect(connectedPk.publicKey).toBeInstanceOf(SlhDsaSha2128sPublicKey);
      expect(
        (connectedPk.publicKey as SlhDsaSha2128sPublicKey).toUint8Array(),
      ).toEqual(slhPublicKey.toUint8Array());
      expect(connectHandler).toHaveBeenCalledOnce();
    });

    it("connects with a mixed Ed25519 + SLH-DSA-SHA2-128s MultiKey AccountInfo after BCS round-trip", async () => {
      const mockWallet = createSlhDsaMockWallet({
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
        AnyPublicKeyVariant.SlhDsaSha2_128s,
      );
      expect(connectedMultiKey.publicKeys[1].publicKey).toBeInstanceOf(
        SlhDsaSha2128sPublicKey,
      );
    });
  });

  describe("onAccountChange", () => {
    it("updates connected account and emits accountChange for SLH-DSA and mixed MultiKey accounts", async () => {
      const trigger: { callback?: (account: AccountInfo) => void } = {};
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
        onAccountChangeTrigger: trigger,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const accountChangeHandler = vi.fn();
      walletCore.on("accountChange", accountChangeHandler);
      await walletCore.onAccountChange();

      expect(trigger.callback).toBeDefined();

      // Switch to another SLH-DSA SingleKey account (BCS round-tripped)
      await trigger.callback?.(roundTripAccountInfo(otherSlhAccountInfo));
      expect(
        walletCore.account?.address.equals(otherSlhAccountInfo.address),
      ).toBe(true);
      expect(walletCore.account?.publicKey).toBeInstanceOf(AnyPublicKey);
      expect((walletCore.account?.publicKey as AnyPublicKey)?.variant).toBe(
        AnyPublicKeyVariant.SlhDsaSha2_128s,
      );
      expect(accountChangeHandler).toHaveBeenCalledTimes(1);

      // Switch to mixed Ed25519 + SLH-DSA MultiKey account (BCS round-tripped)
      await trigger.callback?.(roundTripAccountInfo(mixedMultiKeyAccountInfo));
      expect(
        walletCore.account?.address.equals(mixedMultiKeyAccountInfo.address),
      ).toBe(true);
      expect(walletCore.account?.publicKey).toBeInstanceOf(MultiKey);
      expect(accountChangeHandler).toHaveBeenCalledTimes(2);
    });
  });

  describe("signTransaction and signAndSubmitTransaction", () => {
    it("signs a raw transaction and returns a BCS-round-tripped SLH-DSA AccountAuthenticatorSingleKey", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signTransaction"].signTransaction,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: roundTripAuthenticator(slhTxnAuthenticator),
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const result = await walletCore.signTransaction({
        transactionOrPayload: slhSimpleTxn,
      });

      expect(result.authenticator).toBeInstanceOf(
        AccountAuthenticatorSingleKey,
      );
      const auth = result.authenticator as AccountAuthenticatorSingleKey;
      expect(auth.public_key.variant).toBe(AnyPublicKeyVariant.SlhDsaSha2_128s);
      expect(auth.public_key.publicKey).toBeInstanceOf(SlhDsaSha2128sPublicKey);
      expect(auth.signature.signature).toBeInstanceOf(SlhDsaSha2128sSignature);
      expect(result.rawTransaction).toEqual(
        slhSimpleTxn.rawTransaction.bcsToBytes(),
      );

      // Verify ts-sdk generateSignedTransaction (which calls normalizeBundle -> BCS deserialize)
      const signedTxnBytes = generateSignedTransaction({
        transaction: slhSimpleTxn,
        senderAuthenticator: result.authenticator,
      });
      expect(signedTxnBytes.length).toBeGreaterThan(
        SlhDsaSha2128sSignature.LENGTH,
      );
    });

    it("signs a raw transaction with a mixed MultiKey AccountAuthenticatorMultiKey", async () => {
      const mockWallet = createSlhDsaMockWallet({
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
        SlhDsaSha2128sSignature.LENGTH,
      );
    });

    it("submits an SLH-DSA signed transaction via WalletCore.submitTransaction", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const customSubmitter = {
        submitTransaction: vi.fn(async (args) => {
          // Exercise real BCS normalization/serialization of the SLH-DSA authenticator
          const signedBytes = generateSignedTransaction({
            transaction: args.transaction,
            senderAuthenticator: args.senderAuthenticator,
          });
          expect(signedBytes.length).toBeGreaterThan(
            SlhDsaSha2128sSignature.LENGTH,
          );
          return { hash: "0xslhdsa1234" } as any;
        }),
      };

      const walletCore = new WalletCore(
        [],
        { network: Network.DEVNET, transactionSubmitter: customSubmitter },
        true,
      );
      await walletCore.connect(mockWallet.name);

      const response = await walletCore.submitTransaction({
        transaction: slhSimpleTxn,
        senderAuthenticator: roundTripAuthenticator(slhTxnAuthenticator),
      });

      expect(customSubmitter.submitTransaction).toHaveBeenCalledOnce();
      expect(response.hash).toBe("0xslhdsa1234");
    });

    it("submits an SLH-DSA signed transaction via WalletCore.submitTransaction default fullnode path", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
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
        transaction: slhSimpleTxn,
        senderAuthenticator: roundTripAuthenticator(slhTxnAuthenticator),
      });

      expect(mockProvider).toHaveBeenCalledOnce();
      expect(postedBody).toBeInstanceOf(Uint8Array);
      expect((postedBody as Uint8Array).length).toBeGreaterThan(
        SlhDsaSha2128sSignature.LENGTH,
      );
      expect(response.hash).toBe("0xdefaultfullnodehash");
    });

    it("signAndSubmitTransaction forwards through wallet feature for SLH-DSA accounts", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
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
    it("signs a message and returns an SLH-DSA AnySignature", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: validSlhMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const output = await walletCore.signMessage({
        message: "Hello post-quantum Aptos",
        nonce: "pq-nonce-123",
      });

      expect(output.fullMessage).toBe(FULL_MESSAGE);
      expect(output.signature).toBeInstanceOf(AnySignature);
      expect((output.signature as AnySignature).signature).toBeInstanceOf(
        SlhDsaSha2128sSignature,
      );
    });

    it("verifies a valid SLH-DSA AnyPublicKey + AnySignature via signMessageAndVerify", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: validSlhMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const isValid = await walletCore.signMessageAndVerify({
        message: "Hello post-quantum Aptos",
        nonce: "pq-nonce-123",
      });

      expect(isValid).toBe(true);
    });

    it("returns false for an SLH-DSA signature from a different key", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: wrongKeySlhMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const isValid = await walletCore.signMessageAndVerify({
        message: "Hello post-quantum Aptos",
        nonce: "pq-nonce-123",
      });

      expect(isValid).toBe(false);
    });

    it("returns false for an SLH-DSA signature when fullMessage is tampered", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: `${FULL_MESSAGE} (tampered)`,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: validSlhMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      const isValid = await walletCore.signMessageAndVerify({
        message: "Hello post-quantum Aptos",
        nonce: "pq-nonce-123",
      });

      expect(isValid).toBe(false);
    });

    it("rejects for a mismatched inner signature scheme (Ed25519 AnySignature against SLH-DSA AnyPublicKey)", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: validEdMessageSig,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      await expect(
        walletCore.signMessageAndVerify({
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
        }),
      ).rejects.toThrow(
        /Signature variant 0 cannot be verified by a public key of variant 5/,
      );
    });

    it("rejects when wallet returns a bare SlhDsaSha2128sSignature instead of AnySignature", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: slhAccountInfo,
      });
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValue({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: validSlhMessageSig.signature,
        },
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      await expect(
        walletCore.signMessageAndVerify({
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
        }),
      ).rejects.toThrow(/AnySignature/);
    });

    it("verifies valid and invalid mixed Ed25519 + SLH-DSA MultiKey signatures via signMessageAndVerify", async () => {
      const mockWallet = createSlhDsaMockWallet({
        accountInfo: mixedMultiKeyAccountInfo,
      });
      mockedWallets.push(mockWallet);

      const walletCore = new WalletCore([], { network: Network.DEVNET }, true);
      await walletCore.connect(mockWallet.name);

      // Valid 2-of-2 mixed signature
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValueOnce({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: validMultiKeyMessageSig,
        },
      });
      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
        }),
      ).toBe(true);

      // Invalid 2-of-2 mixed signature (SLH-DSA signature from wrong key)
      vi.mocked(
        mockWallet.features["aptos:signMessage"].signMessage,
      ).mockResolvedValueOnce({
        status: UserResponseStatus.APPROVED,
        args: {
          fullMessage: FULL_MESSAGE,
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
          prefix: "APTOS",
          signature: invalidMultiKeyMessageSig,
        },
      });
      expect(
        await walletCore.signMessageAndVerify({
          message: "Hello post-quantum Aptos",
          nonce: "pq-nonce-123",
        }),
      ).toBe(false);
    });
  });
});
