// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IConfidentialCrowdfunding
 * @notice Interface for the Confidential Crowdfunding platform
 * @dev Defines the core functions for privacy-preserving crowdfunding on Avalanche
 */
interface IConfidentialCrowdfunding {
    // ═══════════════════════════════════════════════════════════════════
    //                           ENUMS
    // ═══════════════════════════════════════════════════════════════════

    enum CampaignStatus {
        Active,         // Campaign is accepting contributions
        Funded,         // Campaign has reached its goal
        Failed,         // Campaign deadline passed without reaching goal
        Completed,      // All milestones released, campaign finished
        Cancelled       // Campaign was cancelled by owner
    }

    enum MilestoneStatus {
        Pending,        // Milestone not yet reached
        Approved,       // Milestone verified and approved for release
        Released,       // Funds for this milestone have been released
        Rejected        // Milestone was rejected
    }

    // ═══════════════════════════════════════════════════════════════════
    //                           STRUCTS
    // ═══════════════════════════════════════════════════════════════════

    struct Campaign {
        uint256 id;
        address creator;
        string title;
        string description;
        string imageHash;           // IPFS hash or URL for campaign image
        uint256 goalAmount;         // Target amount in wei
        uint256 totalRaised;        // Public aggregate total (plaintext)
        uint256 totalBackers;       // Number of unique backers
        uint256 deadline;           // Unix timestamp
        CampaignStatus status;
        uint256 createdAt;
    }

    struct Milestone {
        string title;
        string description;
        uint256 fundPercentage;     // Percentage of total funds (basis points, 10000 = 100%)
        MilestoneStatus status;
        uint256 releasedAt;
    }

    struct Contribution {
        address contributor;
        uint256 amount;             // Stored encrypted in production (eERC)
        uint256 timestamp;
        bytes32 encryptedData;      // Encrypted contribution metadata
        bool isRevealed;            // Whether contributor opted to reveal
    }

    // ═══════════════════════════════════════════════════════════════════
    //                           EVENTS
    // ═══════════════════════════════════════════════════════════════════

    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed creator,
        string title,
        uint256 goalAmount,
        uint256 deadline
    );

    event ContributionReceived(
        uint256 indexed campaignId,
        uint256 newTotal,
        uint256 backerCount,
        uint256 timestamp
    );

    event MilestoneApproved(
        uint256 indexed campaignId,
        uint256 indexed milestoneIndex
    );

    event FundsReleased(
        uint256 indexed campaignId,
        uint256 indexed milestoneIndex,
        uint256 amount
    );

    event ContributionRevealed(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount
    );

    event CampaignStatusChanged(
        uint256 indexed campaignId,
        CampaignStatus newStatus
    );

    event RefundIssued(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount
    );

    // ═══════════════════════════════════════════════════════════════════
    //                        CORE FUNCTIONS
    // ═══════════════════════════════════════════════════════════════════

    function createCampaign(
        string calldata title,
        string calldata description,
        string calldata imageHash,
        uint256 goalAmount,
        uint256 durationDays,
        string[] calldata milestoneTitles,
        string[] calldata milestoneDescriptions,
        uint256[] calldata milestonePercentages
    ) external returns (uint256 campaignId);

    function contribute(uint256 campaignId) external payable;

    function approveMilestone(uint256 campaignId, uint256 milestoneIndex) external;

    function releaseMilestoneFunds(uint256 campaignId, uint256 milestoneIndex) external;

    function revealContribution(uint256 campaignId) external;

    function claimRefund(uint256 campaignId) external;

    // ═══════════════════════════════════════════════════════════════════
    //                        VIEW FUNCTIONS
    // ═══════════════════════════════════════════════════════════════════

    function getCampaign(uint256 campaignId) external view returns (Campaign memory);

    function getMilestones(uint256 campaignId) external view returns (Milestone[] memory);

    function getCampaignCount() external view returns (uint256);

    function getContribution(uint256 campaignId, address contributor)
        external
        view
        returns (Contribution memory);
}
