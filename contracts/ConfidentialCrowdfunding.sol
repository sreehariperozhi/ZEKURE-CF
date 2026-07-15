// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./interfaces/IConfidentialCrowdfunding.sol";

/**
 * @title ConfidentialCrowdfunding
 * @author Team1 India SpeedRun — Confidential Crowdfunding
 * @notice Privacy-preserving crowdfunding platform on Avalanche
 * @dev Individual contribution amounts are kept confidential while the aggregate
 *      total remains publicly verifiable. Uses encrypted storage for contributor
 *      data with an auditor view-key mechanism for compliance.
 *
 *      In production, this integrates with Avalanche's eERC (Encrypted ERC-20)
 *      for on-chain encryption of contribution amounts using zk-SNARKs.
 *      For the hackathon MVP, contributions use native AVAX with privacy
 *      simulated through access-controlled storage.
 */
contract ConfidentialCrowdfunding is IConfidentialCrowdfunding {
    // ═══════════════════════════════════════════════════════════════════
    //                         STATE VARIABLES
    // ═══════════════════════════════════════════════════════════════════

    /// @notice Platform owner/deployer
    address public owner;

    /// @notice Designated auditor address (can view all contribution details)
    address public auditor;

    /// @notice Total number of campaigns created
    uint256 public campaignCount;

    /// @notice Campaign ID → Campaign data
    mapping(uint256 => Campaign) public campaigns;

    /// @notice Campaign ID → array of milestones
    mapping(uint256 => Milestone[]) public campaignMilestones;

    /// @notice Campaign ID → contributor address → Contribution data
    mapping(uint256 => mapping(address => Contribution)) private contributions;

    /// @notice Campaign ID → array of contributor addresses (for iteration)
    mapping(uint256 => address[]) private campaignContributors;

    /// @notice Campaign ID → contributor address → whether they've contributed
    mapping(uint256 => mapping(address => bool)) private hasContributed;

    /// @notice Campaign ID → total funds already released via milestones
    mapping(uint256 => uint256) public fundsReleased;

    // ═══════════════════════════════════════════════════════════════════
    //                           MODIFIERS
    // ═══════════════════════════════════════════════════════════════════

    modifier onlyOwner() {
        require(msg.sender == owner, "Only platform owner");
        _;
    }

    modifier onlyAuditor() {
        require(msg.sender == auditor || msg.sender == owner, "Only auditor or owner");
        _;
    }

    modifier onlyCampaignCreator(uint256 campaignId) {
        require(msg.sender == campaigns[campaignId].creator, "Only campaign creator");
        _;
    }

    modifier campaignExists(uint256 campaignId) {
        require(campaignId > 0 && campaignId <= campaignCount, "Campaign does not exist");
        _;
    }

    modifier campaignActive(uint256 campaignId) {
        require(campaigns[campaignId].status == CampaignStatus.Active, "Campaign not active");
        require(block.timestamp < campaigns[campaignId].deadline, "Campaign deadline passed");
        _;
    }

    // ═══════════════════════════════════════════════════════════════════
    //                          CONSTRUCTOR
    // ═══════════════════════════════════════════════════════════════════

    /**
     * @notice Deploy the Confidential Crowdfunding platform
     * @param _auditor Address of the designated compliance auditor
     */
    constructor(address _auditor) {
        owner = msg.sender;
        auditor = _auditor;
    }

    // ═══════════════════════════════════════════════════════════════════
    //                        CORE FUNCTIONS
    // ═══════════════════════════════════════════════════════════════════

    /**
     * @notice Create a new crowdfunding campaign
     * @param title Campaign title
     * @param description Campaign description
     * @param imageHash IPFS hash or URL for the campaign image
     * @param goalAmount Target funding amount in wei
     * @param durationDays Number of days the campaign will run
     * @param milestoneTitles Array of milestone titles
     * @param milestoneDescriptions Array of milestone descriptions
     * @param milestonePercentages Array of fund release percentages (basis points, must sum to 10000)
     * @return campaignId The ID of the newly created campaign
     */
    function createCampaign(
        string calldata title,
        string calldata description,
        string calldata imageHash,
        uint256 goalAmount,
        uint256 durationDays,
        string[] calldata milestoneTitles,
        string[] calldata milestoneDescriptions,
        uint256[] calldata milestonePercentages
    ) external returns (uint256 campaignId) {
        require(bytes(title).length > 0, "Title required");
        require(goalAmount > 0, "Goal must be > 0");
        require(durationDays > 0 && durationDays <= 365, "Duration: 1-365 days");
        require(
            milestoneTitles.length == milestoneDescriptions.length &&
            milestoneTitles.length == milestonePercentages.length,
            "Milestone arrays length mismatch"
        );
        require(milestoneTitles.length > 0 && milestoneTitles.length <= 10, "1-10 milestones required");

        // Verify milestone percentages sum to 10000 (100%)
        uint256 totalPercentage;
        for (uint256 i = 0; i < milestonePercentages.length; i++) {
            require(milestonePercentages[i] > 0, "Milestone % must be > 0");
            totalPercentage += milestonePercentages[i];
        }
        require(totalPercentage == 10000, "Milestones must sum to 100%");

        campaignCount++;
        campaignId = campaignCount;

        campaigns[campaignId] = Campaign({
            id: campaignId,
            creator: msg.sender,
            title: title,
            description: description,
            imageHash: imageHash,
            goalAmount: goalAmount,
            totalRaised: 0,
            totalBackers: 0,
            deadline: block.timestamp + (durationDays * 1 days),
            status: CampaignStatus.Active,
            createdAt: block.timestamp
        });

        // Create milestones
        for (uint256 i = 0; i < milestoneTitles.length; i++) {
            campaignMilestones[campaignId].push(
                Milestone({
                    title: milestoneTitles[i],
                    description: milestoneDescriptions[i],
                    fundPercentage: milestonePercentages[i],
                    status: MilestoneStatus.Pending,
                    releasedAt: 0
                })
            );
        }

        emit CampaignCreated(campaignId, msg.sender, title, goalAmount, campaigns[campaignId].deadline);
    }

    /**
     * @notice Contribute to a campaign (amount is kept confidential)
     * @dev In production, the amount would be encrypted using eERC.
     *      For MVP, we store it in access-controlled private mapping.
     *      The public aggregate total is updated, but individual amounts
     *      are only visible to the campaign creator and auditor.
     * @param campaignId The campaign to contribute to
     */
    function contribute(uint256 campaignId)
        external
        payable
        campaignExists(campaignId)
        campaignActive(campaignId)
    {
        require(msg.value > 0, "Contribution must be > 0");
        require(msg.sender != campaigns[campaignId].creator, "Creator cannot contribute");

        Campaign storage campaign = campaigns[campaignId];

        // Track unique backers
        if (!hasContributed[campaignId][msg.sender]) {
            hasContributed[campaignId][msg.sender] = true;
            campaignContributors[campaignId].push(msg.sender);
            campaign.totalBackers++;

            contributions[campaignId][msg.sender] = Contribution({
                contributor: msg.sender,
                amount: msg.value,
                timestamp: block.timestamp,
                encryptedData: keccak256(abi.encodePacked(msg.sender, msg.value, block.timestamp)),
                isRevealed: false
            });
        } else {
            // Additional contribution from same backer
            contributions[campaignId][msg.sender].amount += msg.value;
            contributions[campaignId][msg.sender].timestamp = block.timestamp;
            contributions[campaignId][msg.sender].encryptedData = keccak256(
                abi.encodePacked(msg.sender, contributions[campaignId][msg.sender].amount, block.timestamp)
            );
        }

        // Update public aggregate total — this is the ONLY public data
        campaign.totalRaised += msg.value;

        // Check if goal is reached
        if (campaign.totalRaised >= campaign.goalAmount) {
            campaign.status = CampaignStatus.Funded;
            emit CampaignStatusChanged(campaignId, CampaignStatus.Funded);
        }

        // Emit event with ONLY aggregate data (no contributor info)
        emit ContributionReceived(
            campaignId,
            campaign.totalRaised,
            campaign.totalBackers,
            block.timestamp
        );
    }

    /**
     * @notice Approve a milestone (only campaign creator)
     * @param campaignId The campaign ID
     * @param milestoneIndex Index of the milestone to approve
     */
    function approveMilestone(uint256 campaignId, uint256 milestoneIndex)
        external
        campaignExists(campaignId)
        onlyCampaignCreator(campaignId)
    {
        require(
            campaigns[campaignId].status == CampaignStatus.Funded ||
            campaigns[campaignId].status == CampaignStatus.Active,
            "Campaign must be funded or active"
        );
        require(milestoneIndex < campaignMilestones[campaignId].length, "Invalid milestone");
        require(
            campaignMilestones[campaignId][milestoneIndex].status == MilestoneStatus.Pending,
            "Milestone not pending"
        );

        // Ensure previous milestones are completed
        if (milestoneIndex > 0) {
            require(
                campaignMilestones[campaignId][milestoneIndex - 1].status == MilestoneStatus.Released,
                "Previous milestone not released"
            );
        }

        campaignMilestones[campaignId][milestoneIndex].status = MilestoneStatus.Approved;
        emit MilestoneApproved(campaignId, milestoneIndex);
    }

    /**
     * @notice Release funds for an approved milestone
     * @param campaignId The campaign ID
     * @param milestoneIndex Index of the milestone to release funds for
     */
    function releaseMilestoneFunds(uint256 campaignId, uint256 milestoneIndex)
        external
        campaignExists(campaignId)
        onlyCampaignCreator(campaignId)
    {
        Milestone storage milestone = campaignMilestones[campaignId][milestoneIndex];
        require(milestone.status == MilestoneStatus.Approved, "Milestone not approved");

        Campaign storage campaign = campaigns[campaignId];
        uint256 releaseAmount = (campaign.totalRaised * milestone.fundPercentage) / 10000;

        require(address(this).balance >= releaseAmount, "Insufficient contract balance");

        milestone.status = MilestoneStatus.Released;
        milestone.releasedAt = block.timestamp;
        fundsReleased[campaignId] += releaseAmount;

        // Transfer funds to campaign creator
        (bool success, ) = payable(campaign.creator).call{value: releaseAmount}("");
        require(success, "Transfer failed");

        emit FundsReleased(campaignId, milestoneIndex, releaseAmount);

        // Check if all milestones are released
        bool allReleased = true;
        for (uint256 i = 0; i < campaignMilestones[campaignId].length; i++) {
            if (campaignMilestones[campaignId][i].status != MilestoneStatus.Released) {
                allReleased = false;
                break;
            }
        }
        if (allReleased) {
            campaign.status = CampaignStatus.Completed;
            emit CampaignStatusChanged(campaignId, CampaignStatus.Completed);
        }
    }

    /**
     * @notice Allow a contributor to reveal their own contribution (opt-in transparency)
     * @param campaignId The campaign to reveal contribution for
     */
    function revealContribution(uint256 campaignId) external campaignExists(campaignId) {
        require(hasContributed[campaignId][msg.sender], "You haven't contributed");
        require(!contributions[campaignId][msg.sender].isRevealed, "Already revealed");

        contributions[campaignId][msg.sender].isRevealed = true;

        emit ContributionRevealed(
            campaignId,
            msg.sender,
            contributions[campaignId][msg.sender].amount
        );
    }

    /**
     * @notice Claim a refund if campaign failed (deadline passed, goal not reached)
     * @param campaignId The campaign to claim refund from
     */
    function claimRefund(uint256 campaignId) external campaignExists(campaignId) {
        Campaign storage campaign = campaigns[campaignId];

        // Auto-mark as failed if deadline passed and not funded
        if (
            block.timestamp >= campaign.deadline &&
            campaign.status == CampaignStatus.Active
        ) {
            campaign.status = CampaignStatus.Failed;
            emit CampaignStatusChanged(campaignId, CampaignStatus.Failed);
        }

        require(campaign.status == CampaignStatus.Failed, "Campaign not failed");
        require(hasContributed[campaignId][msg.sender], "You haven't contributed");

        uint256 refundAmount = contributions[campaignId][msg.sender].amount;
        require(refundAmount > 0, "No funds to refund");

        // Reset contribution
        contributions[campaignId][msg.sender].amount = 0;
        campaign.totalRaised -= refundAmount;

        (bool success, ) = payable(msg.sender).call{value: refundAmount}("");
        require(success, "Refund transfer failed");

        emit RefundIssued(campaignId, msg.sender, refundAmount);
    }

    // ═══════════════════════════════════════════════════════════════════
    //                        VIEW FUNCTIONS
    // ═══════════════════════════════════════════════════════════════════

    /**
     * @notice Get public campaign data (no contributor details)
     * @param campaignId The campaign ID
     * @return Campaign struct with public data
     */
    function getCampaign(uint256 campaignId)
        external
        view
        campaignExists(campaignId)
        returns (Campaign memory)
    {
        return campaigns[campaignId];
    }

    /**
     * @notice Get all milestones for a campaign
     * @param campaignId The campaign ID
     * @return Array of Milestone structs
     */
    function getMilestones(uint256 campaignId)
        external
        view
        campaignExists(campaignId)
        returns (Milestone[] memory)
    {
        return campaignMilestones[campaignId];
    }

    /**
     * @notice Get total number of campaigns
     * @return Total campaign count
     */
    function getCampaignCount() external view returns (uint256) {
        return campaignCount;
    }

    /**
     * @notice Get contribution details — ONLY accessible by contributor, creator, or auditor
     * @dev This is the privacy-preserving access control. In production with eERC,
     *      this data would be encrypted on-chain and only decryptable with view-keys.
     * @param campaignId The campaign ID
     * @param contributor The contributor's address
     * @return Contribution struct (restricted access)
     */
    function getContribution(uint256 campaignId, address contributor)
        external
        view
        campaignExists(campaignId)
        returns (Contribution memory)
    {
        require(
            msg.sender == contributor ||
            msg.sender == campaigns[campaignId].creator ||
            msg.sender == auditor ||
            msg.sender == owner,
            "Unauthorized: only contributor, creator, auditor, or owner"
        );
        return contributions[campaignId][contributor];
    }

    /**
     * @notice Get all contributors for a campaign — ONLY for creator/auditor (compliance)
     * @param campaignId The campaign ID
     * @return Array of contributor addresses
     */
    function getCampaignContributors(uint256 campaignId)
        external
        view
        campaignExists(campaignId)
        returns (address[] memory)
    {
        require(
            msg.sender == campaigns[campaignId].creator ||
            msg.sender == auditor ||
            msg.sender == owner,
            "Unauthorized: only creator, auditor, or owner"
        );
        return campaignContributors[campaignId];
    }

    /**
     * @notice Get all contribution details for auditor compliance view
     * @param campaignId The campaign ID
     * @return contributors Array of contributor addresses
     * @return amounts Array of contribution amounts
     * @return timestamps Array of contribution timestamps
     */
    function getAuditReport(uint256 campaignId)
        external
        view
        campaignExists(campaignId)
        onlyAuditor
        returns (
            address[] memory contributors,
            uint256[] memory amounts,
            uint256[] memory timestamps
        )
    {
        address[] memory addrs = campaignContributors[campaignId];
        uint256 len = addrs.length;

        contributors = new address[](len);
        amounts = new uint256[](len);
        timestamps = new uint256[](len);

        for (uint256 i = 0; i < len; i++) {
            contributors[i] = addrs[i];
            amounts[i] = contributions[campaignId][addrs[i]].amount;
            timestamps[i] = contributions[campaignId][addrs[i]].timestamp;
        }
    }

    /**
     * @notice Check if a specific address has contributed to a campaign
     * @param campaignId The campaign ID
     * @param contributor The address to check
     * @return Whether the address has contributed
     */
    function hasUserContributed(uint256 campaignId, address contributor)
        external
        view
        returns (bool)
    {
        return hasContributed[campaignId][contributor];
    }

    /**
     * @notice Get all active campaigns (returns array of IDs)
     * @return Array of active campaign IDs
     */
    function getActiveCampaigns() external view returns (uint256[] memory) {
        uint256 activeCount = 0;

        // First pass: count active campaigns
        for (uint256 i = 1; i <= campaignCount; i++) {
            if (
                campaigns[i].status == CampaignStatus.Active &&
                block.timestamp < campaigns[i].deadline
            ) {
                activeCount++;
            }
        }

        // Second pass: populate array
        uint256[] memory activeIds = new uint256[](activeCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= campaignCount; i++) {
            if (
                campaigns[i].status == CampaignStatus.Active &&
                block.timestamp < campaigns[i].deadline
            ) {
                activeIds[index] = i;
                index++;
            }
        }

        return activeIds;
    }

    // ═══════════════════════════════════════════════════════════════════
    //                       ADMIN FUNCTIONS
    // ═══════════════════════════════════════════════════════════════════

    /**
     * @notice Update the auditor address
     * @param _newAuditor New auditor address
     */
    function setAuditor(address _newAuditor) external onlyOwner {
        require(_newAuditor != address(0), "Invalid auditor address");
        auditor = _newAuditor;
    }

    /**
     * @notice Cancel a campaign (emergency, owner only)
     * @param campaignId The campaign ID to cancel
     */
    function cancelCampaign(uint256 campaignId)
        external
        campaignExists(campaignId)
    {
        require(
            msg.sender == owner || msg.sender == campaigns[campaignId].creator,
            "Only owner or creator"
        );
        require(
            campaigns[campaignId].status == CampaignStatus.Active,
            "Campaign not active"
        );

        campaigns[campaignId].status = CampaignStatus.Failed;
        emit CampaignStatusChanged(campaignId, CampaignStatus.Failed);
    }

    // Allow contract to receive AVAX
    receive() external payable {}
}
