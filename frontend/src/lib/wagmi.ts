import { createConfig, http } from "wagmi";
import { bsc, bscTestnet, sepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const DEFAULT_RPC_URLS: Record<number, string> = {
  [bsc.id]:
    process.env.NEXT_PUBLIC_RPC_URL || "https://bsc-dataseed.binance.org",
  [bscTestnet.id]: "https://data-seed-prebsc-1-s1.binance.org:8545",
  [sepolia.id]: "https://rpc.sepolia.org",
};

export const TARGET_CHAIN_ID = Number(
  process.env.NEXT_PUBLIC_CHAIN_ID || bsc.id,
);

export const wagmiConfig = createConfig({
  chains: [bsc, bscTestnet, sepolia],
  connectors: [injected()],
  transports: {
    [bsc.id]: http(DEFAULT_RPC_URLS[bsc.id]),
    [bscTestnet.id]: http(DEFAULT_RPC_URLS[bscTestnet.id]),
    [sepolia.id]: http(DEFAULT_RPC_URLS[sepolia.id]),
  },
  ssr: true,
});
