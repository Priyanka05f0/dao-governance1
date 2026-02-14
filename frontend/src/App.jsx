import { useEffect, useState } from "react";
import { ethers } from "ethers";
import GovernorABI from "./abi/MyGovernor.json";
import addresses from "./contract-addresses.json";

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [governor, setGovernor] = useState(null);
  const [account, setAccount] = useState("");
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(false);

  // -----------------------------
  // CONNECT WALLET
  // -----------------------------
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert("Please install MetaMask");
        return;
      }

      const prov = new ethers.BrowserProvider(window.ethereum);

      // Ensure correct network (Hardhat = 31337)
      const chainId = await window.ethereum.request({
        method: "eth_chainId",
      });

      if (chainId !== "0x7a69") {
        alert("Please switch MetaMask to Hardhat Network (31337)");
        return;
      }

      await prov.send("eth_requestAccounts", []);

      const sign = await prov.getSigner();
      const userAddress = await sign.getAddress();

      const gov = new ethers.Contract(
        addresses.GOVERNOR_ADDRESS,
        GovernorABI.abi,
        sign
      );

      setProvider(prov);
      setSigner(sign);
      setGovernor(gov);
      setAccount(userAddress);
    } catch (err) {
      console.error(err);
      alert("Wallet connection failed");
    }
  };

  // -----------------------------
  // FETCH PROPOSALS
  // -----------------------------
  const fetchProposals = async () => {
    try {
      if (!governor) return;

      setLoading(true);

      const filter = governor.filters.ProposalCreated();
      const events = await governor.queryFilter(filter);

      if (!events || events.length === 0) {
        setProposals([]);
        setLoading(false);
        return;
      }

      const states = [
        "Pending",
        "Active",
        "Canceled",
        "Defeated",
        "Succeeded",
        "Queued",
        "Expired",
        "Executed",
      ];

      const formatted = await Promise.all(
        events.map(async (event) => {
          const id = event.args.proposalId;
          const description = event.args.description;
          const stateIndex = await governor.state(id);

          return {
            id,
            description,
            state: states[Number(stateIndex)],
          };
        })
      );

      setProposals(formatted.reverse());
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (governor) {
      fetchProposals();
    }
  }, [governor]);

  // -----------------------------
  // CAST VOTE
  // -----------------------------
  const castVote = async (proposalId, voteType) => {
    try {
      if (!governor) return;

      setLoading(true);

      const tx = await governor.castVote(proposalId, voteType);
      await tx.wait();

      await fetchProposals();
      setLoading(false);
    } catch (error) {
      console.error(error);
      alert("Voting failed");
      setLoading(false);
    }
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div
      style={{
        padding: "40px",
        background: "#111",
        color: "white",
        minHeight: "100vh",
      }}
    >
      <h1>DAO Governance UI</h1>

      {!account ? (
        <button
          data-testid="connect-wallet-button"
          onClick={connectWallet}
        >
          Connect Wallet
        </button>
      ) : (
        <p data-testid="user-address">
          Connected: {account}
        </p>
      )}

      <h2>Proposals</h2>

      {loading && <p>Loading...</p>}

      {proposals.length === 0 && !loading && (
        <p>No proposals found.</p>
      )}

      {proposals.map((proposal) => (
        <div
          key={proposal.id.toString()}
          data-testid="proposal-list-item"
          style={{
            border: "1px solid gray",
            padding: "20px",
            marginBottom: "15px",
          }}
        >
          <p>
            <strong>ID:</strong> {proposal.id.toString()}
          </p>

          <p>
            <strong>Title:</strong> {proposal.description}
          </p>

          <p>
            <strong>Status:</strong> {proposal.state}
          </p>

          {proposal.state === "Active" && (
            <>
              <button
                data-testid="vote-for-button"
                onClick={() => castVote(proposal.id, 1)}
                disabled={loading}
              >
                Vote For
              </button>

              <button
                data-testid="vote-against-button"
                onClick={() => castVote(proposal.id, 0)}
                disabled={loading}
              >
                Vote Against
              </button>

              <button
                data-testid="vote-abstain-button"
                onClick={() => castVote(proposal.id, 2)}
                disabled={loading}
              >
                Vote Abstain
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default App;