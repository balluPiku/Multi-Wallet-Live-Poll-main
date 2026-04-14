import { useEffect, useMemo, useState } from "react";
import { mapWalletError } from "./lib/errors";
import {
  getContractEvents,
  getContractId,
  getRpcUrl,
  getWalletAddress,
  invokeVote,
  readResults,
  waitForTransaction,
} from "./lib/soroban";
import { openWalletModal } from "./lib/wallet";
import { TxStatus, VoteEventItem } from "./types";

function App() {
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [txHash, setTxHash] = useState<string>("");
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [yesVotes, setYesVotes] = useState<number>(0);
  const [noVotes, setNoVotes] = useState<number>(0);
  const [events, setEvents] = useState<VoteEventItem[]>([]);
  const [lastLedger, setLastLedger] = useState<number | undefined>(undefined);

  const totalVotes = useMemo(() => yesVotes + noVotes, [yesVotes, noVotes]);
  const yesShare = useMemo(() => {
    if (totalVotes === 0) {
      return 0;
    }

    return Math.round((yesVotes / totalVotes) * 100);
  }, [totalVotes, yesVotes]);
  const noShare = useMemo(() => {
    if (totalVotes === 0) {
      return 0;
    }

    return Math.round((noVotes / totalVotes) * 100);
  }, [noVotes, totalVotes]);
  const walletPreview = walletAddress
    ? `${walletAddress.slice(0, 6)}…${walletAddress.slice(-6)}`
    : "Not connected";

  async function refreshResults() {
    try {
      const { yes, no } = await readResults();
      setYesVotes(yes);
      setNoVotes(no);
    } catch {
      // UI should stay responsive even if read call fails momentarily.
    }
  }

  async function connectWallet() {
    setErrorMessage("");
    try {
      await openWalletModal();
      const address = await getWalletAddress();
      setWalletAddress(address);
    } catch (error) {
      setErrorMessage(mapWalletError(error));
    }
  }

  async function submitVote(option: "yes" | "no") {
    setErrorMessage("");
    setTxStatus("pending");

    try {
      const hash = await invokeVote(option);
      setTxHash(hash);

      const finalStatus = await waitForTransaction(hash);
      if (finalStatus === "SUCCESS") {
        setTxStatus("success");
        await refreshResults();
      } else {
        setTxStatus("fail");
        setErrorMessage("Transaction failed on-chain.");
      }
    } catch (error) {
      setTxStatus("fail");
      setErrorMessage(mapWalletError(error));
    }
  }

  useEffect(() => {
    refreshResults();

    const interval = setInterval(async () => {
      const eventItems = (await getContractEvents(lastLedger)) as Array<{
        id?: string;
        ledger?: number;
        txHash?: string;
        value?: unknown;
      }>;

      if (eventItems.length === 0) {
        return;
      }

      const normalized = eventItems.map((item) => ({
        id: item.id || crypto.randomUUID(),
        ledger: Number(item.ledger || 0),
        txHash: item.txHash || "",
        option: "vote",
        rawValue: item.value,
      }));

      const newestLedger = Math.max(...normalized.map((item) => item.ledger));
      setLastLedger(newestLedger);
      setEvents((prev) => [...normalized, ...prev].slice(0, 20));
      await refreshResults();
    }, 5000);

    return () => clearInterval(interval);
  }, [lastLedger]);

  return (
    <div className="app-shell">
      <div className="backdrop backdrop-left" />
      <div className="backdrop backdrop-right" />

      <main className="dashboard">
        <header className="hero">
          <div>
            <p className="eyebrow">Stellar testnet poll suite</p>
            <h1>PulseVote</h1>
            <p className="subtext">
              A sharper multi-wallet polling experience for Soroban, rebuilt with a cleaner
              interface and fresh deployment flow.
            </p>
          </div>
          <div className="hero-pill">Freighter ready</div>
        </header>

        <section className="meta-grid">
          <article className="meta-item">
            <span>RPC</span>
            <strong>{getRpcUrl()}</strong>
          </article>
          <article className="meta-item">
            <span>Contract ID</span>
            <strong>{getContractId() || "Missing in .env"}</strong>
          </article>
          <article className="meta-item">
            <span>Wallet</span>
            <strong>{walletPreview}</strong>
          </article>
        </section>

        <section className="panel-grid">
          <article className="panel spotlight">
            <div className="panel-head">
              <div>
                <p className="panel-label">Connect and vote</p>
                <h2>Command the poll from one screen.</h2>
              </div>
            </div>

            <div className="actions">
              <button onClick={connectWallet}>Connect Wallet</button>
              <button
                onClick={() => submitVote("yes")}
                disabled={!walletAddress || txStatus === "pending"}
                className="secondary"
              >
                Vote YES
              </button>
              <button
                onClick={() => submitVote("no")}
                disabled={!walletAddress || txStatus === "pending"}
                className="secondary"
              >
                Vote NO
              </button>
            </div>
          </article>

          <article className="panel status-panel">
            <div className="panel-head">
              <div>
                <p className="panel-label">Transaction state</p>
                <h2>Submission tracker</h2>
              </div>
            </div>

            <p className={`status status-${txStatus}`}>{txStatus.toUpperCase()}</p>
            {txHash && (
              <p>
                Hash: <span className="mono">{txHash}</span>
              </p>
            )}
            {errorMessage && <p className="error">{errorMessage}</p>}
          </article>
        </section>

        <section className="panel-grid">
          <article className="panel results">
            <div className="panel-head">
              <div>
                <p className="panel-label">Poll results</p>
                <h2>Real-time vote split</h2>
              </div>
              <div className="count-chip">{totalVotes} total</div>
            </div>

            <div className="bars">
              <div className="bar-row">
                <div className="bar-meta">
                  <label>YES</label>
                  <span>
                    {yesVotes} votes · {yesShare}%
                  </span>
                </div>
                <progress value={yesVotes} max={Math.max(totalVotes, 1)} />
              </div>
              <div className="bar-row">
                <div className="bar-meta">
                  <label>NO</label>
                  <span>
                    {noVotes} votes · {noShare}%
                  </span>
                </div>
                <progress value={noVotes} max={Math.max(totalVotes, 1)} />
              </div>
            </div>
          </article>

          <article className="panel events">
            <div className="panel-head">
              <div>
                <p className="panel-label">Recent activity</p>
                <h2>Latest contract events</h2>
              </div>
            </div>

          {events.length === 0 ? (
            <p className="subtext">No events yet.</p>
          ) : (
            <ul>
              {events.map((event) => (
                <li key={event.id}>
                  <strong>Ledger {event.ledger}</strong>
                  <span className="mono">{event.txHash || "n/a"}</span>
                </li>
              ))}
            </ul>
          )}
          </article>
        </section>
      </main>
    </div>
  );
}

export default App;
