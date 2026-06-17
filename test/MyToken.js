const { expect } = require("chai")
const { ethers } = require("hardhat")

describe("MyToken", function () {
    let token
    let owner
    let addr1
    let addr2
    const initialSupply = 1000

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners()
        const MyToken = await ethers.getContractFactory("MyToken")
        token = await MyToken.deploy("WahyuCoin", "WHY", initialSupply)
    })

    it("nama dan simbol harus benar", async function () {
        expect(await token.name()).to.equal("WahyuCoin")
        expect(await token.symbol()).to.equal("WHY")
    })

    it("total supply harus dimiliki owner semua", async function () {
        const totalSupply = await token.totalSupply()
        expect(await token.balanceOf(owner.address)).to.equal(totalSupply)
    })

    it("bisa transfer token", async function () {
        const amount = ethers.parseUnits("100", 18)
        await token.transfer(addr1.address, amount)
        expect(await token.balanceOf(addr1.address)).to.equal(amount)
    })

    it("harus revert kalau transfer lebih dari balance", async function () {
        const tooMuch = ethers.parseUnits("999999", 18)
        await expect(
            token.transfer(addr1.address, tooMuch)
        ).to.be.revertedWith("Balance tidak cukup")
    })

    it("bisa approve dan transferFrom", async function () {
        const amount = ethers.parseUnits("50", 18)
        await token.approve(addr1.address, amount)
        expect(await token.allowance(owner.address, addr1.address)).to.equal(amount)

        await token.connect(addr1).transferFrom(owner.address, addr2.address, amount)
        expect(await token.balanceOf(addr2.address)).to.equal(amount)
    })

    it("harus revert kalau transferFrom tanpa allowance cukup", async function () {
        const amount = ethers.parseUnits("50", 18)
        await expect(
            token.connect(addr1).transferFrom(owner.address, addr2.address, amount)
        ).to.be.revertedWith("Allowance tidak cukup")
    })

    it("allowance harus berkurang setelah transferFrom", async function () {
        const amount = ethers.parseUnits("50", 18)
        const used = ethers.parseUnits("20", 18)
        await token.approve(addr1.address, amount)
        await token.connect(addr1).transferFrom(owner.address, addr2.address, used)

        const remaining = await token.allowance(owner.address, addr1.address)
        expect(remaining).to.equal(amount - used)
    })
})