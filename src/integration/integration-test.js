export const promoDeposit = async (name, amount, authority, cosigner, program) => {
    if (name.length > PLAYER_NAME_LEN) return { success: false, data: null, msg: "Invalid Parameter." };
    let result = { success: false, data: null, msg: "" };
    try {
        const config = pda([POP_TAG], program.programId);
        const treasury = pda([POP_TREASURY_TAG, config.toBuffer()], program.programId);
        console.log("hello");
        const ata_pop_user = await findTokenAddress(wallet.publicKey, POP_TOKEN_ADDRESS);
        const user = pda([POP_USER_TAG, authority.toBuffer()], program.programId);
        const tx = new anchor.web3.Transaction();
        const ix = await program.methods
            .deposit({
                name,
                amount,
            })
            .accounts({
                authority,
                config,
                user,
                treasury,
                cosigner,
                ata_pop_user,
                ata_pop_treasury,
                pop_token_mint,
                token_program,
                ...defaults,
            })
            .instruction();
        tx.add(ix);
        result = { success: true, data: tx, msg: "" };
    } catch (e) {
        result = { success: false, data: null, msg: e.message };
    } finally {
        return result;
    }
};
