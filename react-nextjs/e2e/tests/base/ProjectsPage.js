import { AbstractPage } from "./AbstractPage.js";

export default class ProjectsPage extends AbstractPage {

    baseUrl = "/projects";

    constructor( page ) {
        super( page );
        this.dialogLoc = page.getByRole( "dialog" );
        this.nameInputLoc = this.dialogLoc.getByLabel( "User name" );
        this.submitBtnLoc = this.dialogLoc.getByRole( "button", { name: "Submit" } );
        this.envFilterBtnLoc = page.getByRole( "columnheader", { name: "Environment" } ).getByRole( "button" );
        this.filterDropdownLoc = page.locator( ".ant-table-filter-dropdown" );
        this.filterOptionLoc = this.filterDropdownLoc.getByRole( "menuitem" );
        this.filterResetBtnLoc = this.filterDropdownLoc.getByRole( "button", { name: "Reset" } );
        this.filterOkBtnLoc = this.filterDropdownLoc.getByRole( "button", { name: "OK" } );
        // second column of the body rows, the header row has no cells
        this.envCellLoc = page.locator( ".ant-table-tbody tr.ant-table-row td:nth-child(2)" );
        this.nextPageBtnLoc = page.getByRole( "listitem", { name: "Next Page" } );
    }

    rowLoc( name ) {
        return this.page.getByRole( "row" ).filter( { hasText: name } );
    }

    async filterByEnv( env ) {
        await this.envFilterBtnLoc.click();
        await this.filterOptionLoc.filter( { hasText: env } ).click();
        await this.filterOkBtnLoc.click();
    }

    async resetFilter() {
        await this.envFilterBtnLoc.click();
        await this.filterResetBtnLoc.click();
        await this.filterOkBtnLoc.click();
    }
}
