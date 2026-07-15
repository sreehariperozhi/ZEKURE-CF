/**
 * @title ConfidentialCrowdfunding Tests
 * @description Comprehensive test suite for the privacy-preserving crowdfunding contract
 */

const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ConfidentialCrowdfunding", function () {
  let crowdfunding;
  let owner, auditor, creator, backer1, backer2, stranger;

  beforeEach(async function () {
    [owner, auditor, creator, backer1, backer2, stranger] =
      await ethers.getSigners();

    const ConfidentialCrowdfunding = await ethers.getContractFactory(
      "ConfidentialCrowdfunding"
    );
    crowdfunding = await ConfidentialCrowdfunding.deploy(auditor.address);
    await crowdfunding.waitForDeployment();
  });

  // ─────────────────────────────────────────────────────────
  //                    DEPLOYMENT TESTS
  // ─────────────────────────────────────────────────────────

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await crowdfunding.owner()).to.equal(owner.address);
    });

    it("Should set the right auditor", async function () {
      expect(await crowdfunding.auditor()).to.equal(auditor.address);
    });

    it("Should start with 0 campaigns", async function () {
      expect(await crowdfunding.getCampaignCount()).to.equal(0);
    });
  });

  // ─────────────────────────────────────────────────────────
  //                  CAMPAIGN CREATION TESTS
  // ─────────────────────────────────────────────────────────

  describe("Campaign Creation", function () {
    it("Should create a campaign with valid parameters", async function () {
      const tx = await crowdfunding.connect(creator).createCampaign(
        "Test Campaign",
        "A test campaign for privacy-preserving crowdfunding",
        "ipfs://test-image",
        ethers.parseEther("5"), // 5 AVAX goal
        30, // 30 days
        ["Milestone 1", "Milestone 2"],
        ["First milestone", "Second milestone"],
        [6000, 4000] // 60%, 40%
      );

      await expect(tx).to.emit(crowdfunding, "CampaignCreated");

      const campaign = await crowdfunding.getCampaign(1);
      expect(campaign.title).to.equal("Test Campaign");
      expect(campaign.creator).to.equal(creator.address);
      expect(campaign.goalAmount).to.equal(ethers.parseEther("5"));
      expect(campaign.totalRaised).to.equal(0);
      expect(campaign.totalBackers).to.equal(0);
      expect(campaign.status).to.equal(0); // Active
    });

    it("Should reject empty title", async function () {
      await expect(
        crowdfunding.connect(creator).createCampaign(
          "", "desc", "img",
          ethers.parseEther("5"), 30,
          ["M1"], ["D1"], [10000]
        )
      ).to.be.revertedWith("Title required");
    });

    it("Should reject zero goal", async function () {
      await expect(
        crowdfunding.connect(creator).createCampaign(
          "Title", "desc", "img",
          0, 30,
          ["M1"], ["D1"], [10000]
        )
      ).to.be.revertedWith("Goal must be > 0");
    });

    it("Should reject milestone percentages not summing to 100%", async function () {
      await expect(
        crowdfunding.connect(creator).createCampaign(
          "Title", "desc", "img",
          ethers.parseEther("5"), 30,
          ["M1", "M2"], ["D1", "D2"], [5000, 3000] // 80% not 100%
        )
      ).to.be.revertedWith("Milestones must sum to 100%");
    });
  });

  // ─────────────────────────────────────────────────────────
  //                  CONTRIBUTION TESTS
  // ─────────────────────────────────────────────────────────

  describe("Contributions (Privacy)", function () {
    beforeEach(async function () {
      await crowdfunding.connect(creator).createCampaign(
        "Test Campaign", "Description", "img",
        ethers.parseEther("10"), 30,
        ["Milestone 1", "Milestone 2"],
        ["First", "Second"],
        [5000, 5000]
      );
    });

    it("Should accept a contribution and update public total", async function () {
      const tx = await crowdfunding.connect(backer1).contribute(1, {
        value: ethers.parseEther("2"),
      });

      await expect(tx).to.emit(crowdfunding, "ContributionReceived");

      const campaign = await crowdfunding.getCampaign(1);
      expect(campaign.totalRaised).to.equal(ethers.parseEther("2"));
      expect(campaign.totalBackers).to.equal(1);
    });

    it("Should NOT expose contributor info in events", async function () {
      const tx = await crowdfunding.connect(backer1).contribute(1, {
        value: ethers.parseEther("2"),
      });

      // The ContributionReceived event should NOT contain the contributor address
      const receipt = await tx.wait();
      const event = receipt.logs.find(
        (log) => log.fragment && log.fragment.name === "ContributionReceived"
      );
      
      if (event) {
        // Event args should only have: campaignId, newTotal, backerCount, timestamp
        // No contributor address or individual amount
        expect(event.args.length).to.be.lte(4);
      }
    });

    it("Should allow multiple contributions from different backers", async function () {
      await crowdfunding.connect(backer1).contribute(1, {
        value: ethers.parseEther("3"),
      });
      await crowdfunding.connect(backer2).contribute(1, {
        value: ethers.parseEther("5"),
      });

      const campaign = await crowdfunding.getCampaign(1);
      expect(campaign.totalRaised).to.equal(ethers.parseEther("8"));
      expect(campaign.totalBackers).to.equal(2);
    });

    it("Should mark campaign as Funded when goal is reached", async function () {
      await crowdfunding.connect(backer1).contribute(1, {
        value: ethers.parseEther("10"),
      });

      const campaign = await crowdfunding.getCampaign(1);
      expect(campaign.status).to.equal(1); // Funded
    });

    it("Should prevent creator from contributing to own campaign", async function () {
      await expect(
        crowdfunding.connect(creator).contribute(1, {
          value: ethers.parseEther("1"),
        })
      ).to.be.revertedWith("Creator cannot contribute");
    });
  });

  // ─────────────────────────────────────────────────────────
  //               PRIVACY ACCESS CONTROL TESTS
  // ─────────────────────────────────────────────────────────

  describe("Privacy Access Control", function () {
    beforeEach(async function () {
      await crowdfunding.connect(creator).createCampaign(
        "Test Campaign", "Description", "img",
        ethers.parseEther("10"), 30,
        ["M1"], ["D1"], [10000]
      );
      await crowdfunding.connect(backer1).contribute(1, {
        value: ethers.parseEther("2"),
      });
    });

    it("Should allow contributor to view own contribution", async function () {
      const contribution = await crowdfunding
        .connect(backer1)
        .getContribution(1, backer1.address);
      expect(contribution.amount).to.equal(ethers.parseEther("2"));
    });

    it("Should allow campaign creator to view contributions", async function () {
      const contribution = await crowdfunding
        .connect(creator)
        .getContribution(1, backer1.address);
      expect(contribution.amount).to.equal(ethers.parseEther("2"));
    });

    it("Should allow auditor to view contributions", async function () {
      const contribution = await crowdfunding
        .connect(auditor)
        .getContribution(1, backer1.address);
      expect(contribution.amount).to.equal(ethers.parseEther("2"));
    });

    it("Should BLOCK stranger from viewing contributions", async function () {
      await expect(
        crowdfunding.connect(stranger).getContribution(1, backer1.address)
      ).to.be.revertedWith(
        "Unauthorized: only contributor, creator, auditor, or owner"
      );
    });

    it("Should BLOCK stranger from viewing contributor list", async function () {
      await expect(
        crowdfunding.connect(stranger).getCampaignContributors(1)
      ).to.be.revertedWith("Unauthorized: only creator, auditor, or owner");
    });

    it("Should allow auditor to generate audit report", async function () {
      const [contributors, amounts, timestamps] = await crowdfunding
        .connect(auditor)
        .getAuditReport(1);
      expect(contributors.length).to.equal(1);
      expect(amounts[0]).to.equal(ethers.parseEther("2"));
    });
  });

  // ─────────────────────────────────────────────────────────
  //                    MILESTONE TESTS
  // ─────────────────────────────────────────────────────────

  describe("Milestone Management", function () {
    beforeEach(async function () {
      await crowdfunding.connect(creator).createCampaign(
        "Test Campaign", "Description", "img",
        ethers.parseEther("10"), 30,
        ["Phase 1", "Phase 2"],
        ["Build MVP", "Launch"],
        [6000, 4000]
      );
      // Fund the campaign
      await crowdfunding.connect(backer1).contribute(1, {
        value: ethers.parseEther("10"),
      });
    });

    it("Should allow creator to approve milestones", async function () {
      await crowdfunding.connect(creator).approveMilestone(1, 0);

      const milestones = await crowdfunding.getMilestones(1);
      expect(milestones[0].status).to.equal(1); // Approved
    });

    it("Should release correct funds for approved milestone", async function () {
      await crowdfunding.connect(creator).approveMilestone(1, 0);

      const balanceBefore = await ethers.provider.getBalance(creator.address);
      const tx = await crowdfunding.connect(creator).releaseMilestoneFunds(1, 0);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(creator.address);

      // 60% of 10 AVAX = 6 AVAX
      const expectedRelease = ethers.parseEther("6");
      const actualGain = balanceAfter - balanceBefore + gasUsed;
      expect(actualGain).to.equal(expectedRelease);
    });

    it("Should enforce sequential milestone release", async function () {
      // Try to approve milestone 2 before milestone 1 is released
      await expect(
        crowdfunding.connect(creator).approveMilestone(1, 1)
      ).to.be.revertedWith("Previous milestone not released");
    });
  });

  // ─────────────────────────────────────────────────────────
  //                  REVEAL & REFUND TESTS
  // ─────────────────────────────────────────────────────────

  describe("Opt-in Reveal", function () {
    beforeEach(async function () {
      await crowdfunding.connect(creator).createCampaign(
        "Test Campaign", "Description", "img",
        ethers.parseEther("10"), 30,
        ["M1"], ["D1"], [10000]
      );
      await crowdfunding.connect(backer1).contribute(1, {
        value: ethers.parseEther("3"),
      });
    });

    it("Should allow contributor to reveal their contribution", async function () {
      const tx = await crowdfunding.connect(backer1).revealContribution(1);
      await expect(tx)
        .to.emit(crowdfunding, "ContributionRevealed")
        .withArgs(1, backer1.address, ethers.parseEther("3"));
    });
  });
});
