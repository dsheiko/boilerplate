import { AbstractPage } from "./AbstractPage.js";

export default class ProjectsPage extends AbstractPage {

    baseUrl = "/projects";

    constructor( page ) {
        super( page );
        this.dialogLoc = page.getByRole( "dialog" );
        this.nameInputLoc = this.dialogLoc.getByLabel( "User name" );
        this.submitBtnLoc = this.dialogLoc.getByRole( "button", { name: "Submit" } );
        this.envFilterBtnLoc = page.getByRole( "columnheader", { name: "Environment" } )
            .getByRole( "button", { name: "filter" } );
        this.filterResetBtnLoc = page.getByRole( "button", { name: "Reset" } );
        this.filterOkBtnLoc = page.getByRole( "button", { name: "OK" } );
    }

    rowLoc( name ) {
        return this.page.getByRole( "row" ).filter( { hasText: name } );
    }

    // Project rows with any environment but the given one
    otherEnvRowsLoc( env ) {
        return this.page.getByRole( "row" )
            .filter( { has: this.page.getByRole( "link", { name: "Edit" } ) } )
            .filter( { hasNot: this.page.getByRole( "cell", { name: env, exact: true } ) } );
    }

    filterOptionLoc( env ) {
        return this.page.getByRole( "menuitem", { name: env, exact: true } );
    }

    pageBtnLoc( number ) {
        return this.page.getByRole( "listitem", { name: String( number ), exact: true } );
    }

    async filterByEnv( env ) {
        await this.envFilterBtnLoc.click();
        await this.filterOptionLoc( env ).click();
        await this.filterOkBtnLoc.click();
    }

    async resetEnvFilter() {
        await this.envFilterBtnLoc.click();
        await this.filterResetBtnLoc.click();
        await this.filterOkBtnLoc.click();
    }
}
